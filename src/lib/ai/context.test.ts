import { describe, it, expect } from 'vitest'
import type { SupabaseClient } from '@supabase/supabase-js'
import { buildConversationContext } from './context'

/** Minimal fake matching the query chain in buildConversationContext:
 *  from().select().eq().eq().order().limit() → { data, error }. */
function fakeDb(rows: unknown[]): SupabaseClient {
  const chain = {
    from: () => chain,
    select: () => chain,
    eq: () => chain,
    order: () => chain,
    limit: () => Promise.resolve({ data: rows, error: null }),
  }
  return chain as unknown as SupabaseClient
}

describe('buildConversationContext', () => {
  it('maps sender_type to role and returns chronological order', async () => {
    // DB returns newest-first (created_at DESC); the fn reverses it.
    const rows = [
      { sender_type: 'customer', content_text: 'third' },
      { sender_type: 'agent', content_text: 'second' },
      { sender_type: 'customer', content_text: 'first' },
    ]
    const out = await buildConversationContext(fakeDb(rows), 'conv-1')
    expect(out).toEqual([
      { role: 'user', content: 'first' },
      { role: 'assistant', content: 'second' },
      { role: 'user', content: 'third' },
    ])
  })

  it('treats bot messages as assistant', async () => {
    const out = await buildConversationContext(
      fakeDb([{ sender_type: 'bot', content_text: 'auto reply' }]),
      'conv-1',
    )
    expect(out).toEqual([{ role: 'assistant', content: 'auto reply' }])
  })

  it('drops empty / whitespace-only messages', async () => {
    const out = await buildConversationContext(
      fakeDb([
        { sender_type: 'customer', content_text: '   ' },
        { sender_type: 'customer', content_text: null },
        { sender_type: 'customer', content_text: 'real' },
      ]),
      'conv-1',
    )
    expect(out).toEqual([{ role: 'user', content: 'real' }])
  })

  describe('pending question followed by another message', () => {
    const contents = async (latest: string, questionAt: string) => {
      const out = await buildConversationContext(
        fakeDb([
          { sender_type: 'customer', content_text: latest, created_at: '2026-12-31T20:00:00Z' },
          { sender_type: 'customer', content_text: '¿precio de curación?', created_at: questionAt },
          { sender_type: 'bot', content_text: 'Registré su cita.', created_at: '2026-12-28T15:00:00Z' },
        ]),
        'conv-1',
      )
      return out.map((m) => m.content)
    }
    const daysAgo = '2026-12-29T15:00:00Z'

    it.each(['Buenas', 'Olaaa', 'hola, buenas tardes 👋', '¡Buenos días!', 'Hola qué tal'])(
      'drops the old question when the customer only says "%s"',
      async (latest) => {
        expect(await contents(latest, daysAgo)).toEqual(['Registré su cita.', latest])
      },
    )

    it.each(['sigo esperando', 'bueno', 'hola, ¿y el precio?', 'Hola 2'])(
      'keeps it when the customer says "%s"',
      async (latest) => {
        expect(await contents(latest, daysAgo)).toContain('¿precio de curación?')
      },
    )

    it('keeps a question asked just before the greeting', async () => {
      expect(await contents('Buenas', '2026-12-31T19:59:50Z')).toContain('¿precio de curación?')
    })
  })
})
