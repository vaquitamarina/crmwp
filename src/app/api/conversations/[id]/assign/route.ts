import { NextResponse, after } from 'next/server';

import { requireRole, toErrorResponse } from '@/lib/auth/account';
import { runAutomationsForTrigger } from '@/lib/automations/engine';
import { getT } from '@/lib/i18n/translate';

const t = getT('Api');

/** Assign a chat from the inbox and fire `conversation_assigned`. */
export async function POST(
  request: Request,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    const { supabase, accountId } = await requireRole('agent');
    const { id } = await params;
    const body = (await request.json().catch(() => null)) as {
      agent_id?: unknown;
    } | null;
    const agentId = body?.agent_id;
    if (agentId !== null && (typeof agentId !== 'string' || !agentId)) {
      return NextResponse.json({ error: t('conversations.agentIdRequired') }, { status: 400 });
    }

    const { data: before, error: readError } = await supabase
      .from('conversations')
      .select('assigned_agent_id, contact_id')
      .eq('id', id)
      .eq('account_id', accountId)
      .maybeSingle();
    if (readError) throw readError;
    if (!before) {
      return NextResponse.json({ error: t('common.conversationNotFound') }, { status: 404 });
    }

    // The database clears an assignee who is no longer in the account, so
    // the stored value is the answer, not the requested one.
    const { data: stored, error } = await supabase
      .from('conversations')
      .update({ assigned_agent_id: agentId })
      .eq('id', id)
      .eq('account_id', accountId)
      .select('assigned_agent_id')
      .single();
    if (error) throw error;

    const assigned = stored.assigned_agent_id as string | null;
    if (assigned && assigned !== before.assigned_agent_id) {
      after(() =>
        runAutomationsForTrigger({
          accountId,
          triggerType: 'conversation_assigned',
          contactId: before.contact_id,
          context: { conversation_id: id, agent_id: assigned },
        })
      );
    }
    return NextResponse.json({ assigned_agent_id: assigned });
  } catch (error) {
    return toErrorResponse(error);
  }
}
