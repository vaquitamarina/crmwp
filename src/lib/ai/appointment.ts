import type { SupabaseClient } from '@supabase/supabase-js'
import { addContactTagIfAbsent } from '@/lib/contacts/tag-write'
import { APPOINTMENT_PIPELINE, APPOINTMENT_TAG } from './defaults'
import type { AppointmentRequest } from './types'

interface RecordArgs {
  accountId: string
  userId: string
  contactId: string
  conversationId: string
  appointment: AppointmentRequest
}

/**
 * Show an appointment request in the CRM: tag the contact and keep one open
 * card per conversation. The model repeats the request when a detail
 * changes, so an existing card is updated in place, wherever staff moved it.
 *
 * Never throws: the customer's reply must go out even if this fails.
 */
export async function recordAppointmentRequest(
  db: SupabaseClient,
  args: RecordArgs,
): Promise<void> {
  const { accountId, userId, contactId, conversationId, appointment } = args
  try {
    const { data: tag } = await db
      .from('tags')
      .select('id')
      .eq('account_id', accountId)
      .eq('name', APPOINTMENT_TAG)
      .limit(1)
      .maybeSingle()
    if (tag) await addContactTagIfAbsent(db, { accountId, contactId, tagId: tag.id })

    const { data: pipeline } = await db
      .from('pipelines')
      .select('id')
      .eq('account_id', accountId)
      .eq('name', APPOINTMENT_PIPELINE)
      .limit(1)
      .maybeSingle()
    if (!pipeline) return

    const details = {
      title: `${appointment.name} · ${appointment.treatment} · ${appointment.time}`,
      notes: `Nombre: ${appointment.name}\nTratamiento: ${appointment.treatment}\nHorario preferido: ${appointment.time}`,
    }

    const { data: open, error: openErr } = await db
      .from('deals')
      .select('id')
      .eq('account_id', accountId)
      .eq('pipeline_id', pipeline.id)
      .eq('conversation_id', conversationId)
      .eq('status', 'open')
      .limit(1)
      .maybeSingle()
    if (openErr) throw openErr
    if (open) {
      const { error } = await db.from('deals').update(details).eq('id', open.id)
      if (error) throw error
      return
    }

    const [{ data: stage }, { data: account }] = await Promise.all([
      db
        .from('pipeline_stages')
        .select('id')
        .eq('pipeline_id', pipeline.id)
        .order('position', { ascending: true })
        .limit(1)
        .maybeSingle(),
      db.from('accounts').select('default_currency').eq('id', accountId).maybeSingle(),
    ])
    if (!stage) return
    const { error } = await db.from('deals').insert({
      ...details,
      account_id: accountId,
      user_id: userId,
      pipeline_id: pipeline.id,
      stage_id: stage.id,
      contact_id: contactId,
      conversation_id: conversationId,
      currency: account?.default_currency ?? 'USD',
      status: 'open',
    })
    if (error) throw error
  } catch (err) {
    console.error('[ai appointment] could not record the request:', err)
  }
}
