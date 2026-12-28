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
  appointment: { name: 'Ana', treatment: 'limpieza', time: 'martes 10:00' },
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

  it('does nothing for an account without the tag and pipeline', async () => {
    await record({ ...ARGS, accountId: 'unprepared' })
    expect(addContactTagIfAbsent).not.toHaveBeenCalled()
    expect(tables.deals).toHaveLength(0)
  })

  it('swallows failures so the reply still goes out', async () => {
    const error = vi.spyOn(console, 'error').mockImplementation(() => {})
    addContactTagIfAbsent.mockRejectedValue(new Error('db down'))
    await expect(record()).resolves.toBeUndefined()
    error.mockRestore()
  })
})
