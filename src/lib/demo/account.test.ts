import { readFileSync } from 'node:fs'
import { beforeEach, describe, expect, it, vi } from 'vitest'
import type { SupabaseClient } from '@supabase/supabase-js'
import { createFakeDb, type FakeTables } from '@/lib/flows/fake-db.test-helper'

const h = vi.hoisted(() => ({
  db: null as unknown,
  sent: [] as string[],
  tagged: [] as unknown[],
}))
vi.mock('@/lib/flows/admin-client', () => ({ supabaseAdmin: () => h.db }))
vi.mock('@/lib/flows/meta-send', () => ({
  engineSendText: async ({ text }: { text: string }) => {
    h.sent.push(text)
    return { whatsapp_message_id: 'wamid.1' }
  },
}))
vi.mock('@/lib/contacts/tag-events', () => ({
  addContactTagAndDispatch: async (input: unknown) => h.tagged.push(input),
}))

import { dispatchInboundToFlows } from '@/lib/flows/engine'
import { loadDemoAccount, planReset, runReset, setupDemo } from './account'
import { parseClinic } from './clinic'

const clinic = parseClinic(readFileSync('demo/clinica.json', 'utf8'))
let tables: FakeTables
let db: SupabaseClient

beforeEach(() => {
  h.sent = []
  h.tagged = []
  tables = {
    accounts: [
      { id: 'demo', name: 'Cuenta demo', owner_user_id: 'owner-1' },
      { id: 'real', name: 'Cliente real', owner_user_id: 'owner-2' },
    ],
    ai_configs: [
      { account_id: 'demo', system_prompt: null },
      { account_id: 'real', system_prompt: 'intacto' },
    ],
  }
  db = createFakeDb(tables) as unknown as SupabaseClient
  h.db = db
})

const setup = async () => setupDemo(db, await loadDemoAccount(db, 'demo'), clinic)

describe('setupDemo', () => {
  it('prepares only the demo account, and repeating it adds nothing', async () => {
    await setup()
    const counts = () =>
      ['tags', 'pipelines', 'pipeline_stages', 'flows', 'flow_nodes'].map((t) => tables[t].length)
    const first = counts()
    expect(first).toEqual([2, 1, 3, 2, 9])
    await setup()
    expect(counts()).toEqual(first)

    expect(tables.flows.every((f) => f.status === 'active' && f.account_id === 'demo')).toBe(true)
    expect(tables.ai_configs[0]).toMatchObject({ auto_reply_enabled: true, handoff_agent_id: 'owner-1' })
    expect(tables.ai_configs[0].system_prompt).toContain('Limpieza: S/ 80')
    expect(tables.ai_configs[1]).toEqual({ account_id: 'real', system_prompt: 'intacto' })
    expect(tables.accounts[1].name).toBe('Cliente real')
  })

  it('stops before changing anything when the AI key is missing', async () => {
    tables.ai_configs.shift()
    await expect(setup()).rejects.toThrow('clave de IA')
    expect(tables.tags ?? []).toHaveLength(0)
  })

  it('takes a QUIERO INFO lead from the first message to a person', async () => {
    await setup()
    tables.conversations = [{ id: 'conv-1', account_id: 'demo', status: 'open', assigned_agent_id: null }]
    for (const [i, text] of ['QUIERO INFO', 'Carla', 'Dental Sur'].entries()) {
      const result = await dispatchInboundToFlows({
        accountId: 'demo',
        userId: 'owner-1',
        contactId: 'contact-1',
        conversationId: 'conv-1',
        message: { kind: 'text', text, meta_message_id: `m-${i}` },
        isFirstInboundMessage: i === 0,
      })
      expect(result.consumed).toBe(true)
    }
    expect(h.sent).toHaveLength(3)
    expect(h.sent[0]).toContain('su nombre')
    expect(h.sent[1]).toContain('su clínica')
    expect(h.tagged).toHaveLength(1)
    expect(tables.conversations[0]).toMatchObject({ status: 'pending', assigned_agent_id: 'owner-1' })
    expect(tables.flow_runs[0].vars).toEqual({ nombre: 'Carla', clinica: 'Dental Sur' })
  })
})

describe('reset', () => {
  it('deletes test chats but keeps prospects and every other account', async () => {
    await setup()
    const prospectTag = tables.tags.find((t) => t.name === 'Prospecto')!.id
    tables.contacts = [
      { id: 'paciente', account_id: 'demo' },
      { id: 'prospecto', account_id: 'demo' },
      { id: 'cliente', account_id: 'real' },
    ]
    tables.contact_tags = [{ contact_id: 'prospecto', tag_id: prospectTag }]
    tables.deals = [
      { id: 'd1', account_id: 'demo', contact_id: 'paciente' },
      { id: 'd2', account_id: 'demo', contact_id: 'prospecto' },
      { id: 'd3', account_id: 'real', contact_id: 'cliente' },
    ]
    const account = await loadDemoAccount(db, 'demo')
    const plan = await planReset(db, account)
    expect(plan).toEqual({ contactIds: ['paciente'], keptProspects: 1 })
    expect(tables.contacts).toHaveLength(3)

    await runReset(db, account, plan)
    expect(tables.contacts.map((c) => c.id)).toEqual(['prospecto', 'cliente'])
    expect(tables.deals.map((d) => d.id)).toEqual(['d2', 'd3'])
  })

  it('refuses an account that was never set up as the demo', async () => {
    tables.contacts = [{ id: 'cliente', account_id: 'real' }]
    await expect(planReset(db, await loadDemoAccount(db, 'real'))).rejects.toThrow('no se borrará nada')
  })
})
