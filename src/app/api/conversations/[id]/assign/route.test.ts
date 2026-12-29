import { beforeEach, describe, expect, it, vi } from 'vitest';

const h = vi.hoisted(() => ({
  requireRole: vi.fn(),
  run: vi.fn(),
  before: null as Record<string, unknown> | null,
  stored: null as string | null,
  filters: [] as [string, unknown][],
}));

vi.mock('next/server', async (original) => ({
  ...(await original<typeof import('next/server')>()),
  after: (task: () => unknown) => task(),
}));
vi.mock('@/lib/auth/account', () => ({
  requireRole: h.requireRole,
  toErrorResponse: () => Response.json({ error: 'failed' }, { status: 403 }),
}));
vi.mock('@/lib/automations/engine', () => ({ runAutomationsForTrigger: h.run }));

import { POST } from './route';

const query = {
  select: () => query,
  update: () => query,
  eq: (k: string, v: unknown) => (h.filters.push([k, v]), query),
  maybeSingle: async () => ({ data: h.before, error: null }),
  single: async () => ({ data: { assigned_agent_id: h.stored }, error: null }),
};

const assign = (body: unknown) =>
  POST(
    new Request('http://localhost/x', { method: 'POST', body: JSON.stringify(body) }),
    { params: Promise.resolve({ id: 'conv-1' }) }
  );

beforeEach(() => {
  h.requireRole.mockResolvedValue({ supabase: { from: () => query }, accountId: 'acct-1' });
  h.before = { assigned_agent_id: null, contact_id: 'c1' };
  h.stored = 'u-ana';
  h.filters = [];
});

describe('POST /api/conversations/[id]/assign', () => {
  it('assigns within the account and fires conversation_assigned', async () => {
    const res = await assign({ agent_id: 'u-ana' });
    expect(await res.json()).toEqual({ assigned_agent_id: 'u-ana' });
    expect(h.requireRole).toHaveBeenCalledWith('agent');
    expect(h.filters.filter(([k]) => k === 'account_id')).toEqual([
      ['account_id', 'acct-1'],
      ['account_id', 'acct-1'],
    ]);
    expect(h.run).toHaveBeenCalledWith({
      accountId: 'acct-1',
      triggerType: 'conversation_assigned',
      contactId: 'c1',
      context: { conversation_id: 'conv-1', agent_id: 'u-ana' },
    });
  });

  it.each([
    ['the agent did not change', 'u-ana', 'u-ana', 'u-ana'],
    ['the chat is unassigned', 'u-ana', null, null],
    ['the database rejected a former member', null, 'u-gone', null],
  ])('fires nothing when %s', async (_name, before, requested, stored) => {
    h.before = { assigned_agent_id: before, contact_id: 'c1' };
    h.stored = stored;
    expect((await assign({ agent_id: requested })).status).toBe(200);
    expect(h.run).not.toHaveBeenCalled();
  });

  it('answers 404 for a chat of another account and 400 without agent_id', async () => {
    expect((await assign({})).status).toBe(400);
    h.before = null;
    expect((await assign({ agent_id: 'u-ana' })).status).toBe(404);
    expect(h.run).not.toHaveBeenCalled();
  });
});
