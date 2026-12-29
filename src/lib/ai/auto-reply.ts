import { supabaseAdmin } from './admin-client'
import { loadAiConfig } from './config'
import { buildConversationContext } from './context'
import { retrieveKnowledge } from './knowledge'
import { generateReply, type GenerateArgs } from './generate'
import { AiError, type ChatMessage, type GenerateResult } from './types'
import { buildSystemPrompt } from './defaults'
import { buildHandoffSummary } from './handoff'
import { logAiUsage } from './usage'
import { recordAppointmentRequest } from './appointment'
import { latestUserMessage } from './query'
import {
  engineSendText,
  loadAccountMetaCredentials,
} from '@/lib/flows/meta-send'
import { sendTypingIndicator } from '@/lib/whatsapp/meta-api'
import { checkRateLimit, RATE_LIMITS } from '@/lib/rate-limit'
import { runAutomationsForTrigger } from '@/lib/automations/engine'

interface DispatchArgs {
  /** Tenancy key — drives config, contact, and whatsapp_config lookups. */
  accountId: string
  conversationId: string
  contactId: string
  /** The account's WhatsApp config owner, used for the outbound send's
   *  audit columns (mirrors how the flow runner passes it through). */
  configOwnerUserId: string
  /** Meta's wamid of the customer message we're replying to. When set,
   *  a typing indicator (which also marks it read) is shown while the
   *  reply is generated. Optional so older callers keep working. */
  inboundMessageId?: string
}

/**
 * AI auto-reply for a freshly-arrived inbound message.
 *
 * Invoked from the WhatsApp webhook's `after()` block, only when no
 * deterministic flow consumed the message and no automation answered it. Mirrors the flow
 * runner's contract: it owns its try/catch and NEVER throws — a failing
 * or slow LLM call must not affect the webhook's 200 to Meta.
 *
 * Eligibility gates (any → silent no-op):
 *   - AI off / auto-reply disabled for the account
 *   - a human agent is assigned (they own the thread)
 *   - auto-reply was disabled for this conversation (prior handoff)
 *   - there's nothing to reply to
 *
 * Reaching the per-conversation reply cap hands the thread to a human.
 *
 * The 24h WhatsApp session window is inherently open here — we're
 * reacting to a customer message that just landed — so no separate
 * window check is needed.
 */
export async function dispatchInboundToAiReply(
  args: DispatchArgs,
): Promise<void> {
  const {
    accountId,
    conversationId,
    contactId,
    configOwnerUserId,
    inboundMessageId,
  } = args

  try {
    const db = supabaseAdmin()

    const config = await loadAiConfig(accountId)
    if (!config || !config.autoReplyEnabled) return

    const { data: conv, error: convErr } = await db
      .from('conversations')
      .select('assigned_agent_id, ai_autoreply_disabled, ai_reply_count')
      .eq('id', conversationId)
      .maybeSingle()
    if (convErr || !conv) return
    if (conv.assigned_agent_id) return // a human owns this thread
    if (conv.ai_autoreply_disabled) return // handed off / turned off here

    const messages = await buildConversationContext(db, conversationId)
    if (messages.length === 0) return

    const handOffWith = (closingLine: string) =>
      handOff(db, args, {
        closingLine,
        handoffAgentId: config.handoffAgentId,
        messages,
        replyCount: conv.ai_reply_count ?? 0,
      })

    // Cheap early-out; the authoritative cap check is the atomic claim
    // below (this read can race a concurrent inbound).
    if (conv.ai_reply_count >= config.autoReplyMaxPerConversation) {
      await handOffWith('')
      return
    }

    // Account-wide throttle on the shared BYO key. The per-conversation
    // cap bounds one thread; this bounds a burst across many threads (a
    // marketing blast landing 200 replies at once) so we never run the
    // owner's key past the provider's rate limit. Over the limit → skip
    // the auto-reply; the inbound still sits in the inbox for a human.
    const acctLimit = checkRateLimit(
      `ai-autoreply:${accountId}`,
      RATE_LIMITS.aiAutoReplyAccount,
    )
    if (!acctLimit.success) {
      console.warn(
        `[ai auto-reply] account ${accountId} hit the per-account rate limit — skipping this inbound.`,
      )
      return
    }

    // Every gate has passed — we're committed to attempting a reply, so
    // show the customer "typing…" (and mark their message read) while the
    // retrieval + LLM round trips run. Meta clears the indicator after
    // 25 s or when our reply lands, whichever is first, so there's
    // nothing to undo on the handoff / no-text path. Strictly
    // best-effort: a failed indicator must never cost us the reply.
    if (inboundMessageId) {
      await showTypingIndicator(db, accountId, inboundMessageId)
    }

    // Ground the reply in the account's knowledge base (best-effort).
    const knowledge = await retrieveKnowledge(
      db,
      accountId,
      config,
      latestUserMessage(messages),
    )

    const systemPrompt = buildSystemPrompt({
      userPrompt: config.systemPrompt,
      mode: 'auto_reply',
      knowledge,
      appointments: config.appointmentsEnabled,
    })

    const { text, handoff, appointment, usage } = await generateWithRetry({
      config,
      systemPrompt,
      messages,
    })

    // Record token spend on the account's BYO key. Fire-and-forget so it
    // never adds latency to the customer-facing send: `logAiUsage`
    // swallows its own errors, so the floating promise can't reject.
    // Logged regardless of handoff — the provider call happened either
    // way.
    void logAiUsage(db, {
      accountId,
      conversationId,
      mode: 'auto_reply',
      provider: config.provider,
      model: config.model,
      usage,
    })

    // The reply tells the customer their request was noted, so when it could
    // not be saved a person has to pick the chat up.
    const appointmentLost =
      appointment !== undefined &&
      config.appointmentsEnabled &&
      !(await recordAppointmentRequest(db, {
        accountId,
        userId: configOwnerUserId,
        contactId,
        conversationId,
        appointment,
      }))

    if (handoff || !text || appointmentLost) {
      await handOffWith(text)
      return
    }

    if (
      inboundMessageId &&
      (await hasNewerInbound(db, conversationId, inboundMessageId))
    ) {
      return
    }

    // Atomically claim a reply slot: the cap check + increment happen in
    // one UPDATE, so concurrent inbounds can never overshoot the cap. If
    // another inbound just took the last slot, `claimed` is false and we
    // skip the send. (We consume a slot slightly before the send lands —
    // fail-safe: under-reply rather than over-reply.)
    const { data: claimed, error: claimErr } = await db.rpc(
      'claim_ai_reply_slot',
      {
        conversation_id: conversationId,
        max_replies: config.autoReplyMaxPerConversation,
      },
    )
    if (claimErr) {
      // A real error here (vs. losing the cap race) is almost always a
      // deploy issue — e.g. `claim_ai_reply_slot` not EXECUTE-able by the
      // service role, or the migration not applied. Log it loudly: a
      // silent return makes "auto-reply never fires" undiagnosable.
      console.error('[ai auto-reply] claim_ai_reply_slot failed:', claimErr)
      return
    }
    if (claimed !== true) return

    await engineSendText({
      accountId,
      userId: configOwnerUserId,
      conversationId,
      contactId,
      text,
      aiGenerated: true,
    })
  } catch (err) {
    console.error('[ai auto-reply] dispatch failed:', err)
  }
}

/**
 * Stop auto-replying on this thread and hand it to a human. We (a) pause the
 * bot (until someone resumes it or the chat is closed and the customer
 * writes again), (b) mark the thread pending with a short internal note so
 * whoever picks it up has context, (c) route it to the configured handoff
 * agent — null leaves it in the shared queue — and (d) send the model's
 * closing line, if it wrote one, so the customer isn't left in silence.
 * Assigning fires the `on_conversation_assigned` trigger, which notifies the
 * agent.
 */
async function handOff(
  db: ReturnType<typeof supabaseAdmin>,
  { accountId, conversationId, contactId, configOwnerUserId }: DispatchArgs,
  {
    closingLine,
    handoffAgentId,
    messages,
    replyCount,
  }: {
    closingLine: string
    handoffAgentId: string | null
    messages: ChatMessage[]
    replyCount: number
  },
): Promise<void> {
  // Only the run that flips the flag gets a row back, so two quick
  // inbounds can't both send a closing line.
  const { data: paused, error: pauseErr } = await db
    .from('conversations')
    .update({
      ai_autoreply_disabled: true,
      ai_handoff_summary: buildHandoffSummary({ messages, replyCount }),
      status: 'pending',
    })
    .eq('id', conversationId)
    .eq('ai_autoreply_disabled', false)
    .select('assigned_agent_id')
    .maybeSingle()
  if (pauseErr) console.error('[ai auto-reply] pause failed:', pauseErr)
  // Only set the assignee when a target is configured AND the thread
  // isn't already owned — never stomp an existing human assignment.
  let assigned: { assigned_agent_id: string | null } | null = null
  if (handoffAgentId) {
    const { data } = await db
      .from('conversations')
      .update({ assigned_agent_id: handoffAgentId })
      .eq('id', conversationId)
      .is('assigned_agent_id', null)
      .select('assigned_agent_id')
      .maybeSingle()
    assigned = data
  }
  // A failed pause still sends: the line may tell the customer to go to
  // the emergency room.
  if (closingLine && (pauseErr || (paused && !paused.assigned_agent_id))) {
    await engineSendText({
      accountId,
      userId: configOwnerUserId,
      conversationId,
      contactId,
      text: closingLine,
      aiGenerated: true,
    })
  }
  if (assigned?.assigned_agent_id) {
    await runAutomationsForTrigger({
      accountId,
      triggerType: 'conversation_assigned',
      contactId,
      context: { conversation_id: conversationId, agent_id: assigned.assigned_agent_id },
    })
  }
}

const RETRY_DELAYS_MS = [2_000, 5_000, 10_000]
/** The webhook gets 60 s in all and one call may take 30 s. */
const RETRY_WINDOW_MS = 25_000
const RETRYABLE_CODES = new Set(['provider_busy', 'rate_limited', 'network_error'])

/** Nobody is there to press "send" again, so wait out a brief AI outage. */
async function generateWithRetry(args: GenerateArgs): Promise<GenerateResult> {
  const startedAt = Date.now()
  for (let attempt = 0; ; attempt++) {
    try {
      return await generateReply(args)
    } catch (err) {
      const delay = RETRY_DELAYS_MS[attempt]
      if (
        !(err instanceof AiError) ||
        !RETRYABLE_CODES.has(err.code) ||
        delay === undefined ||
        Date.now() - startedAt + delay > RETRY_WINDOW_MS
      ) {
        throw err
      }
      console.warn(`[ai auto-reply] ${err.code}, retrying in ${delay} ms`)
      await new Promise((resolve) => setTimeout(resolve, delay))
    }
  }
}

/** A newer message counts only if the AI will answer it: a photo without a
 *  caption or a button tap must not leave this question unanswered. */
async function hasNewerInbound(
  db: ReturnType<typeof supabaseAdmin>,
  conversationId: string,
  inboundMessageId: string,
): Promise<boolean> {
  const { data, error } = await db
    .from('messages')
    .select('message_id')
    .eq('conversation_id', conversationId)
    .eq('sender_type', 'customer')
    .neq('content_type', 'interactive')
    .not('content_text', 'is', null)
    .order('created_at', { ascending: false })
    // Meta's timestamps are in seconds; ties must resolve the same way for
    // every run, or two quick messages could each wait for the other.
    .order('id', { ascending: false })
    .limit(1)
  if (error || !data || data.length === 0) return false
  return data[0].message_id !== inboundMessageId
}

/**
 * Best-effort "typing…" for the inbound we're about to answer. Swallows
 * every failure (no WhatsApp config, bad token, Meta 4xx) with a warning
 * — the indicator is cosmetic, the reply is not.
 */
async function showTypingIndicator(
  db: ReturnType<typeof supabaseAdmin>,
  accountId: string,
  inboundMessageId: string,
): Promise<void> {
  try {
    const { phoneNumberId, accessToken } = await loadAccountMetaCredentials(
      db,
      accountId,
    )
    await sendTypingIndicator({
      phoneNumberId,
      accessToken,
      messageId: inboundMessageId,
    })
  } catch (err) {
    console.warn('[ai auto-reply] typing indicator failed (continuing):', err)
  }
}
