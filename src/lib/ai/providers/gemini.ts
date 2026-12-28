import type { ProviderResult } from '../types'
import { MAX_OUTPUT_TOKENS } from '../defaults'
import { generateOpenAi } from './openai'
import type { ProviderArgs } from './shared'

/** Call Google Gemini through its OpenAI-compatible endpoint. */
export function generateGemini(args: ProviderArgs): Promise<ProviderResult> {
  return generateOpenAi(args, {
    name: 'Gemini',
    url: 'https://generativelanguage.googleapis.com/v1beta/openai/chat/completions',
    // Gemini 3+ always thinks; keep it low so short replies stay fast. The
    // thinking counts against max_tokens, so without extra room it cuts the
    // reply mid-sentence.
    params: { max_tokens: MAX_OUTPUT_TOKENS * 4, reasoning_effort: 'low' },
  })
}
