import { describe, expect, it } from 'vitest'
import { HANDOFF_SENTINEL, buildSystemPrompt } from './defaults'

describe('buildSystemPrompt', () => {
  // 04:00 UTC on Tuesday is still Monday night in Lima.
  const now = new Date('2026-12-29T04:00:00Z')

  it('gives the auto-reply bot the Lima clock and the handoff marker', () => {
    const prompt = buildSystemPrompt({ userPrompt: null, mode: 'auto_reply', now })
    expect(prompt).toMatch(/lunes, 28 de diciembre de 2026.*23:00/)
    expect(prompt).toMatch(/starting tomorrow: martes, 29 de diciembre; miércoles, 30/)
    expect(prompt).toContain(HANDOFF_SENTINEL)
  })

  it('teaches appointment requests only when they are on and the prompt has no rules of its own', () => {
    const build = (userPrompt: string | null, appointments: boolean) =>
      buildSystemPrompt({ userPrompt, mode: 'auto_reply', appointments, now })
    expect(build(null, true)).toContain('[[CITA: name | service | day with date and time | price]]')
    expect(build(null, false)).not.toContain('[[CITA')
    const ownRules = build('Use [[CITA: a | b | c]]', true)
    expect(ownRules).not.toContain('Appointment requests:')
    expect(ownRules).toContain('needs a fourth field')
    expect(build('Use [[CITA: a | b | c]]', false)).not.toContain('needs a fourth field')
  })

  it('leaves both out of drafts', () => {
    const prompt = buildSystemPrompt({ userPrompt: null, mode: 'draft', now })
    expect(prompt).not.toContain('America/Lima')
    expect(prompt).not.toContain(HANDOFF_SENTINEL)
  })
})
