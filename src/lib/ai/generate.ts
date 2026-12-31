import {
  AiError,
  type AiConfig,
  type AiUsage,
  type AppointmentRequest,
  type ChatMessage,
  type GenerateResult,
} from './types'
import { HANDOFF_SENTINEL, aiRequestTimeoutMs } from './defaults'
import { generateOpenAi } from './providers/openai'
import { generateOpenAiCompatible } from './providers/openai-compatible'
import { generateAnthropic } from './providers/anthropic'
import { generateGemini } from './providers/gemini'

export interface GenerateArgs {
  config: AiConfig
  /** Fully-built system prompt (see `buildSystemPrompt`). */
  systemPrompt: string
  /** Recent conversation turns, oldest first. */
  messages: ChatMessage[]
}

/**
 * Generate the next reply from the account's configured provider.
 * Dispatches to the right adapter, then parses the handoff sentinel out
 * of the raw text. Throws `AiError` on any provider/network failure.
 */
export async function generateReply(args: GenerateArgs): Promise<GenerateResult> {
  const { config, systemPrompt, messages } = args
  const timeoutMs = aiRequestTimeoutMs()
  const providerArgs = {
    apiKey: config.apiKey,
    model: config.model,
    systemPrompt,
    messages,
    timeoutMs,
    baseUrl: config.baseUrl,
  }

  let result: { text: string; usage: AiUsage | null }
  switch (config.provider) {
    case 'openai':
      result = await generateOpenAi(providerArgs)
      break
    case 'openai_compatible':
      result = await generateOpenAiCompatible(providerArgs)
      break
    case 'anthropic':
      result = await generateAnthropic(providerArgs)
      break
    case 'gemini':
      result = await generateGemini(providerArgs)
      break
    default:
      throw new AiError(`Unsupported AI provider: ${config.provider}`, {
        code: 'unsupported_provider',
        status: 400,
      })
  }

  const parsed = parseGeneration(result.text, result.usage)
  return { ...parsed, text: applyGreeting(parsed, config.systemPrompt, messages) }
}

/**
 * Split the raw model output into `{ text, handoff, usage }`. The
 * sentinel can appear alone or trailing a partial reply; either way we
 * treat the turn as a handoff and strip the marker from any remaining
 * text. `usage` is passed straight through (null when the provider
 * didn't report it).
 */
export function parseGeneration(
  raw: string,
  usage: AiUsage | null = null,
): GenerateResult {
  const handoff = raw.includes(HANDOFF_SENTINEL)
  const appointment = parseAppointment(raw)
  const text = raw
    .split(HANDOFF_SENTINEL)
    .join('')
    .replace(APPOINTMENT_MARKERS, '')
    .trim()
  return { text, handoff, appointment, usage }
}

/**
 * An account can fix its opening line by putting `[[SALUDO: text]]` on its
 * own line in its prompt. The bot's first reply then starts with that exact
 * text, because models forget or reword it. Later on it is sent only when the
 * customer just greets again. Handoffs skip it: they may be emergencies.
 */
function applyGreeting(
  { text, handoff }: GenerateResult,
  systemPrompt: string | null,
  messages: ChatMessage[],
): string {
  const greeting = systemPrompt?.match(/^\[\[SALUDO:\s*(.+?)\s*\]\]$/m)?.[1]
  if (!greeting) return text
  const body = text.replace(/\[\[SALUDO\b[^\]]*\]\]/gi, '').trim()
  // A bare marker is the model greeting back; without text the chat would be handed off.
  const onlyGreeted = !body && text !== ''
  if (handoff || (!onlyGreeted && messages.some((m) => m.role === 'assistant'))) return body
  return body ? `${greeting}\n\n${body}` : greeting
}

/** `[[CITA: name | treatment | time | price]]`; prompts may leave the price out. */
const APPOINTMENT_MARKERS = /\[\[CITA\b[^\]]*\]\]/gi
const MAX_APPOINTMENT_FIELD = 80

function parseAppointment(raw: string): AppointmentRequest | undefined {
  const marker = raw.match(APPOINTMENT_MARKERS)?.at(-1)
  if (!marker) return undefined
  const [name, treatment, time, price] = marker
    .slice('[[CITA'.length, -2)
    .replace(/^\s*:/, '')
    .split('|')
    .map((field) => field.trim().slice(0, MAX_APPOINTMENT_FIELD))
  return name && treatment && time
    ? { name, treatment, time, price: parsePrice(price) }
    : undefined
}

/** First amount in the text: "S/ 80", "desde 1,200.50", "80.000" (thousands). */
function parsePrice(text = ''): number | undefined {
  const amount = text
    .match(/\d[\d.,]*/)?.[0]
    .replace(/[.,](?=\d{3}(?!\d))/g, '')
    .replace(',', '.')
  const price = parseFloat(amount ?? '')
  // `deals.value` is NUMERIC(12,2): a larger number would lose the whole card.
  return price > 0 && price < 1e10 ? price : undefined
}
