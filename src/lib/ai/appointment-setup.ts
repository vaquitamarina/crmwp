import type { SupabaseClient } from '@supabase/supabase-js'
import { APPOINTMENT_PIPELINE, APPOINTMENT_TAG } from './defaults.ts'

interface Owner {
  accountId: string
  userId: string
}

/** Unwrap a Supabase result, throwing on error. */
async function ok<T>(
  query: PromiseLike<{ data: T; error: { message: string } | null }>,
): Promise<T> {
  const { data, error } = await query
  if (error) throw new Error(error.message)
  return data
}

async function findOrCreate(
  db: SupabaseClient,
  table: 'tags' | 'pipelines',
  { accountId, userId }: Owner,
  row: { name: string; color?: string },
): Promise<string> {
  const found = await ok(
    db.from(table).select('id').eq('account_id', accountId).eq('name', row.name).limit(1).maybeSingle(),
  )
  if (found) return found.id
  const created = await ok(
    db.from(table).insert({ ...row, account_id: accountId, user_id: userId }).select('id').maybeSingle(),
  )
  if (!created) throw new Error(`could not create the row in ${table}`)
  return created.id
}

/**
 * Return the tag and pipeline that hold the account's appointment requests,
 * creating whatever is missing. Their ids are kept in `ai_configs`, so
 * renaming either one breaks nothing, and a deleted one is made again.
 */
export async function ensureAppointmentSetup(
  db: SupabaseClient,
  owner: Owner,
): Promise<{ tagId: string; pipelineId: string }> {
  const saved = await ok(
    db
      .from('ai_configs')
      .select('appointment_tag_id, appointment_pipeline_id')
      .eq('account_id', owner.accountId)
      .maybeSingle(),
  )
  const tagId: string =
    saved?.appointment_tag_id ??
    (await findOrCreate(db, 'tags', owner, { name: APPOINTMENT_TAG, color: '#eab308' }))
  const pipelineId: string =
    saved?.appointment_pipeline_id ??
    (await findOrCreate(db, 'pipelines', owner, { name: APPOINTMENT_PIPELINE }))

  const stage = await ok(
    db.from('pipeline_stages').select('id').eq('pipeline_id', pipelineId).limit(1).maybeSingle(),
  )
  if (!stage) {
    await ok(
      db.from('pipeline_stages').insert([
        { pipeline_id: pipelineId, name: 'Solicitada', position: 0, color: '#eab308' },
        { pipeline_id: pipelineId, name: 'Confirmada', position: 1, color: '#3b82f6' },
        { pipeline_id: pipelineId, name: 'Atendida', position: 2, color: '#22c55e' },
      ]),
    )
  }

  if (tagId !== saved?.appointment_tag_id || pipelineId !== saved?.appointment_pipeline_id) {
    await ok(
      db
        .from('ai_configs')
        .update({ appointment_tag_id: tagId, appointment_pipeline_id: pipelineId })
        .eq('account_id', owner.accountId),
    )
  }
  return { tagId, pipelineId }
}
