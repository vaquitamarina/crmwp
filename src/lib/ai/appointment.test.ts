import { beforeEach, describe, expect, it, vi } from 'vitest'
import type { SupabaseClient } from '@supabase/supabase-js'
import { createFakeDb, type FakeTables } from '@/lib/flows/fake-db.test-helper'

const addContactTagIfAbsent = vi.hoisted(() => vi.fn())
vi.mock('@/lib/contacts/tag-write', () => ({ addContactTagIfAbsent }))

import { recordAppointmentRequest } from './appointment'

const ARGS = {
  accountId: 'demo',
  userId: 'user-1',
  contactId: 'contact-1',
  conversationId: 'conv-1',
  appointment: { name: 'Ana', treatment: 'limpieza', time: 'martes 10:00', price: 80 as number | undefined },
}

let tables: FakeTables
const record = (args = ARGS) =>
  recordAppointmentRequest(createFakeDb(tables) as unknown as SupabaseClient, args)

beforeEach(() => {
  addContactTagIfAbsent.mockResolvedValue(true)
  tables = {
    tags: [
      { id: 'other-tag', account_id: 'other', name: 'Solicitud de cita' },
      { id: 'tag-1', account_id: 'demo', name: 'Solicitud de cita' },
    ],
    pipelines: [
      { id: 'other-pipe', account_id: 'other', name: 'Citas' },
      { id: 'pipe-1', account_id: 'demo', name: 'Citas' },
    ],
    pipeline_stages: [{ id: 'stage-1', pipeline_id: 'pipe-1', position: 0 }],
    accounts: [{ id: 'demo', default_currency: 'PEN' }],
    ai_configs: [{ account_id: 'demo' }, { account_id: 'new' }],
    deals: [],
  }
})

describe('recordAppointmentRequest', () => {
  it('tags the contact and opens a card with name, treatment and time', async () => {
    await record()
    expect(addContactTagIfAbsent).toHaveBeenCalledWith(expect.anything(), {
      accountId: 'demo',
      contactId: 'contact-1',
      tagId: 'tag-1',
    })
    expect(tables.deals).toHaveLength(1)
    expect(tables.deals[0]).toMatchObject({
      account_id: 'demo',
      pipeline_id: 'pipe-1',
      stage_id: 'stage-1',
      conversation_id: 'conv-1',
      currency: 'PEN',
      value: 80,
      title: 'Ana · limpieza · martes 10:00',
    })
  })

  it('updates the open card in place when a detail changes', async () => {
    await record()
    tables.deals[0].stage_id = 'stage-2'
    await record({ ...ARGS, appointment: { ...ARGS.appointment, time: 'jueves 16:00' } })
    expect(tables.deals).toHaveLength(1)
    expect(tables.deals[0]).toMatchObject({
      stage_id: 'stage-2',
      title: 'Ana · limpieza · jueves 16:00',
    })
  })

  it('files the request at 0 when no price is listed, and fills it in later', async () => {
    await record({ ...ARGS, appointment: { ...ARGS.appointment, price: undefined } })
    expect(tables.deals[0].value).toBe(0)
    await record()
    expect(tables.deals[0].value).toBe(80)
  })

  it('keeps a price staff changed, unless the customer picks another service', async () => {
    await record()
    tables.deals[0].value = 65
    await record({ ...ARGS, appointment: { ...ARGS.appointment, time: 'jueves 16:00' } })
    expect(tables.deals[0].value).toBe(65)
    await record({ ...ARGS, appointment: { ...ARGS.appointment, treatment: 'corona', price: 500 } })
    expect(tables.deals[0].value).toBe(500)
  })

  it('prepares a new account once and files its first request', async () => {
    expect(await record({ ...ARGS, accountId: 'new' })).toBe(true)
    await record({ ...ARGS, accountId: 'new', conversationId: 'conv-2' })

    const pipelines = tables.pipelines.filter((p) => p.account_id === 'new')
    expect(pipelines).toHaveLength(1)
    expect(tables.pipeline_stages.filter((s) => s.pipeline_id === pipelines[0].id)).toHaveLength(3)
    expect(tables.tags.filter((t) => t.account_id === 'new')).toHaveLength(1)
    expect(tables.deals.map((d) => d.pipeline_id)).toEqual([pipelines[0].id, pipelines[0].id])
  })

  it('keeps using the same pipeline after it is renamed', async () => {
    await record()
    tables.pipelines[1].name = 'Agenda'
    await record({ ...ARGS, conversationId: 'conv-2' })
    expect(tables.deals.map((d) => d.pipeline_id)).toEqual(['pipe-1', 'pipe-1'])
    expect(tables.pipelines).toHaveLength(2)
  })

  it('reports a failure instead of throwing', async () => {
    const error = vi.spyOn(console, 'error').mockImplementation(() => {})
    addContactTagIfAbsent.mockRejectedValue(new Error('db down'))
    await expect(record()).resolves.toBe(false)
    error.mockRestore()
  })
})
