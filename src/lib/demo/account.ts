import type { SupabaseClient } from '@supabase/supabase-js'
import { APPOINTMENT_PIPELINE, APPOINTMENT_TAG } from '../ai/defaults.ts'
import {
  PROSPECT_FLOW,
  PROSPECT_TAG,
  buildClinicPrompt,
  buildDemoFlows,
  type Clinic,
} from './clinic.ts'

type Result<T> = { data: T; error: { message: string } | null }

/** Unwrap a Supabase result; the demo scripts stop at the first failure. */
async function ok<T>(query: PromiseLike<Result<T>>): Promise<NonNullable<T>> {
  const { data, error } = await query
  if (error) throw new Error(error.message)
  return data as NonNullable<T>
}

export interface DemoAccount {
  id: string
  name: string
  ownerId: string
}

export async function loadDemoAccount(
  db: SupabaseClient,
  accountId: string,
): Promise<DemoAccount> {
  const row = await ok(
    db.from('accounts').select('id, name, owner_user_id').eq('id', accountId).maybeSingle(),
  )
  if (!row) throw new Error('DEMO_ACCOUNT_ID no corresponde a ninguna cuenta.')
  return { id: row.id, name: row.name, ownerId: row.owner_user_id }
}

async function ensureTag(
  db: SupabaseClient,
  account: DemoAccount,
  name: string,
  color: string,
): Promise<string> {
  const found = await ok(
    db.from('tags').select('id').eq('account_id', account.id).eq('name', name).limit(1).maybeSingle(),
  )
  if (found) return found.id
  const created = await ok(
    db
      .from('tags')
      .insert({ account_id: account.id, user_id: account.ownerId, name, color })
      .select('id')
      .maybeSingle(),
  )
  return created.id
}

async function ensureAppointmentPipeline(
  db: SupabaseClient,
  account: DemoAccount,
): Promise<void> {
  const found = await ok(
    db
      .from('pipelines')
      .select('id')
      .eq('account_id', account.id)
      .eq('name', APPOINTMENT_PIPELINE)
      .limit(1)
      .maybeSingle(),
  )
  const pipeline =
    found ??
    (await ok(
      db
        .from('pipelines')
        .insert({ account_id: account.id, user_id: account.ownerId, name: APPOINTMENT_PIPELINE })
        .select('id')
        .maybeSingle(),
    ))
  const stage = await ok(
    db.from('pipeline_stages').select('id').eq('pipeline_id', pipeline.id).limit(1).maybeSingle(),
  )
  if (stage) return
  await ok(
    db.from('pipeline_stages').insert([
      { pipeline_id: pipeline.id, name: 'Solicitada', position: 0, color: '#eab308' },
      { pipeline_id: pipeline.id, name: 'Confirmada', position: 1, color: '#3b82f6' },
      { pipeline_id: pipeline.id, name: 'Atendida', position: 2, color: '#22c55e' },
    ]),
  )
}

async function ensureFlows(
  db: SupabaseClient,
  account: DemoAccount,
  prospectTagId: string,
): Promise<void> {
  for (const { nodes, ...flow } of buildDemoFlows({ ownerId: account.ownerId, prospectTagId })) {
    const found = await ok(
      db.from('flows').select('id').eq('account_id', account.id).eq('name', flow.name).limit(1).maybeSingle(),
    )
    if (found) continue
    const created = await ok(
      db
        .from('flows')
        .insert({
          ...flow,
          account_id: account.id,
          user_id: account.ownerId,
          trigger_type: 'keyword',
          status: 'draft',
        })
        .select('id')
        .maybeSingle(),
    )
    try {
      await ok(db.from('flow_nodes').insert(nodes.map((n) => ({ ...n, flow_id: created.id }))))
      await ok(db.from('flows').update({ status: 'active' }).eq('id', created.id))
    } catch (err) {
      // Otherwise the next run would find this half-made flow and skip it.
      await db.from('flows').delete().eq('id', created.id)
      throw err
    }
  }
}

/** Load a clinic into the demo account. Safe to repeat for each prospect. */
export async function setupDemo(
  db: SupabaseClient,
  account: DemoAccount,
  clinic: Clinic,
): Promise<void> {
  const aiConfig = await ok(
    db.from('ai_configs').select('account_id').eq('account_id', account.id).maybeSingle(),
  )
  if (!aiConfig) {
    throw new Error(
      'Falta la clave de IA. Entre al CRM con la cuenta de demo, guárdela en la configuración del agente y repita este paso.',
    )
  }

  await ensureTag(db, account, APPOINTMENT_TAG, '#eab308')
  const prospectTagId = await ensureTag(db, account, PROSPECT_TAG, '#22c55e')
  await ensureAppointmentPipeline(db, account)
  await ensureFlows(db, account, prospectTagId)
  await ok(
    db
      .from('accounts')
      .update({ name: clinic.nombre, default_currency: 'PEN' })
      .eq('id', account.id),
  )
  // Last, so the bot only goes live once everything it relies on exists.
  await ok(
    db
      .from('ai_configs')
      .update({
        system_prompt: buildClinicPrompt(clinic),
        is_active: true,
        auto_reply_enabled: true,
        auto_reply_max_per_conversation: 20,
        handoff_agent_id: account.ownerId,
      })
      .eq('account_id', account.id),
  )
}

/** Active automations that silence the AI for the whole account. */
export async function findBlockingAutomations(
  db: SupabaseClient,
  accountId: string,
): Promise<string[]> {
  const rows = await ok(
    db
      .from('automations')
      .select('name')
      .eq('account_id', accountId)
      .eq('is_active', true)
      .in('trigger_type', ['new_message_received', 'keyword_match']),
  )
  return rows.map((r) => r.name as string)
}

const PAGE = 1000
const DELETE_BATCH = 100

async function allContactIds(db: SupabaseClient, accountId: string): Promise<string[]> {
  const ids: string[] = []
  for (;;) {
    const rows = await ok(
      db
        .from('contacts')
        .select('id')
        .eq('account_id', accountId)
        .order('id')
        .range(ids.length, ids.length + PAGE - 1),
    )
    ids.push(...rows.map((r) => r.id as string))
    if (rows.length < PAGE) return ids
  }
}

export interface ResetPlan {
  contactIds: string[]
  keptProspects: number
}

/** What a reset would delete. Prospects are real leads, so they stay. */
export async function planReset(
  db: SupabaseClient,
  account: DemoAccount,
): Promise<ResetPlan> {
  const demoFlow = await ok(
    db.from('flows').select('id').eq('account_id', account.id).eq('name', PROSPECT_FLOW).limit(1).maybeSingle(),
  )
  const prospectTag = await ok(
    db.from('tags').select('id').eq('account_id', account.id).eq('name', PROSPECT_TAG).limit(1).maybeSingle(),
  )
  if (!demoFlow || !prospectTag) {
    throw new Error(
      `La cuenta "${account.name}" no está preparada como demo, así que no se borrará nada. Revise DEMO_ACCOUNT_ID.`,
    )
  }

  const ids = await allContactIds(db, account.id)
  const prospects = new Set<string>()
  for (let i = 0; i < ids.length; i += DELETE_BATCH) {
    const rows = await ok(
      db
        .from('contact_tags')
        .select('contact_id')
        .eq('tag_id', prospectTag.id)
        .in('contact_id', ids.slice(i, i + DELETE_BATCH)),
    )
    for (const row of rows) prospects.add(row.contact_id as string)
  }
  return {
    contactIds: ids.filter((id) => !prospects.has(id)),
    keptProspects: prospects.size,
  }
}

/** Delete the planned contacts; their chats and messages go with them. */
export async function runReset(
  db: SupabaseClient,
  account: DemoAccount,
  plan: ResetPlan,
): Promise<void> {
  for (let i = 0; i < plan.contactIds.length; i += DELETE_BATCH) {
    const batch = plan.contactIds.slice(i, i + DELETE_BATCH)
    // Cards first: they point at the conversations.
    for (const table of ['deals', 'flow_runs']) {
      await ok(db.from(table).delete().eq('account_id', account.id).in('contact_id', batch))
    }
    await ok(db.from('contacts').delete().eq('account_id', account.id).in('id', batch))
  }
}
