import type { SupabaseClient } from '@supabase/supabase-js'
import type { ChatMessage } from './types'
import { aiContextMessageLimit } from './defaults'

interface DbMessage {
  sender_type: 'customer' | 'agent' | 'bot'
  content_text: string | null
  created_at: string
}

/** A message that only says hello: "Olaaa", "Buenas", "hola, buenas tardes 👋". */
const GREETING_ONLY =
  /^[^\p{L}\p{N}]*(?:(?:h?o+l+a+|buen(?:[oa]s)?(?:\s+(?:d[ií]as?|tardes|noches))?|qu[eé]\s+tal|saludos)(?:[^\p{L}\p{N}]+|$))+$/iu
const STALE_MS = 60 * 60 * 1000

/**
 * A customer who greets again after a pause is starting over. Without this the
 * model answers the question left pending days ago instead of the greeting.
 */
function dropStalePending(rows: DbMessage[]): DbMessage[] {
  const last = rows.at(-1)
  if (last?.sender_type !== 'customer' || !GREETING_ONLY.test(last.content_text!)) return rows
  const answeredUpTo = rows.findLastIndex((m) => m.sender_type !== 'customer')
  const cutoff = Date.parse(last.created_at) - STALE_MS
  return rows.filter((m, i) => i <= answeredUpTo || Date.parse(m.created_at) >= cutoff)
}

/**
 * Fetch the last N text messages of a conversation and map them to the
 * provider-neutral chat shape. Customer messages become `user`; agent
 * and bot messages become `assistant`. Non-text messages (media,
 * templates, interactive) are excluded — they carry no text to model.
 *
 * Ordered oldest-first (chronological) so the transcript reads
 * naturally and the most recent customer message lands last.
 */
export async function buildConversationContext(
  db: SupabaseClient,
  conversationId: string,
  limit: number = aiContextMessageLimit(),
): Promise<ChatMessage[]> {
  const { data, error } = await db
    .from('messages')
    .select('sender_type, content_text, created_at')
    .eq('conversation_id', conversationId)
    .eq('content_type', 'text')
    .order('created_at', { ascending: false })
    .limit(limit)

  if (error) throw error

  const rows = ((data ?? []) as DbMessage[])
    .reverse()
    .filter((m) => m.content_text && m.content_text.trim())
  return dropStalePending(rows).map((m) => ({
    role: m.sender_type === 'customer' ? 'user' : 'assistant',
    content: m.content_text!.trim(),
  }))
}
