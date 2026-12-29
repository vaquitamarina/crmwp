import type { SupabaseClient } from '@supabase/supabase-js'
import { addContactTagIfAbsent } from '@/lib/contacts/tag-write'
import { ensureAppointmentSetup } from './appointment-setup'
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
 * Never throws. Returns false when the request is not in the CRM, so the
 * caller can get a person to look at the chat.
 */
export async function recordAppointmentRequest(
  db: SupabaseClient,
  args: RecordArgs,
): Promise<boolean> {
  const { accountId, userId, contactId, conversationId, appointment } = args
  try {
    const { tagId, pipelineId } = await ensureAppointmentSetup(db, { accountId, userId })
    await addContactTagIfAbsent(db, { accountId, contactId, tagId })

    const details = {
      title: `${appointment.name} · ${appointment.treatment} · ${appointment.time}`,
      notes: `Nombre: ${appointment.name}\nServicio: ${appointment.treatment}\nHorario preferido: ${appointment.time}`,
    }

    const { data: open, error: openErr } = await db
      .from('deals')
      .select('id, title, value')
      .eq('account_id', accountId)
      .eq('pipeline_id', pipelineId)
      .eq('conversation_id', conversationId)
      .eq('status', 'open')
      .limit(1)
      .maybeSingle()
    if (openErr) throw openErr
    if (open) {
      // Staff may have agreed another price: replace it only for a new service.
      const keepValue =
        appointment.price === undefined ||
        (Number(open.value) > 0 && open.title.includes(` · ${appointment.treatment} · `))
      const { error } = await db
        .from('deals')
        .update(keepValue ? details : { ...details, value: appointment.price })
        .eq('id', open.id)
      if (error) throw error
      return true
    }

    const [{ data: stage }, { data: account }] = await Promise.all([
      db
        .from('pipeline_stages')
        .select('id')
        .eq('pipeline_id', pipelineId)
        .order('position', { ascending: true })
        .limit(1)
        .maybeSingle(),
      db.from('accounts').select('default_currency').eq('id', accountId).maybeSingle(),
    ])
    if (!stage) throw new Error('the appointment pipeline has no stages')
    const { error } = await db.from('deals').insert({
      ...details,
      value: appointment.price ?? 0,
      account_id: accountId,
      user_id: userId,
      pipeline_id: pipelineId,
      stage_id: stage.id,
      contact_id: contactId,
      conversation_id: conversationId,
      currency: account?.default_currency ?? 'USD',
      status: 'open',
    })
    if (error) throw error
    return true
  } catch (err) {
    console.error('[ai appointment] could not record the request:', err)
    return false
  }
}
