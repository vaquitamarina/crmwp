import { defineConfig } from 'vitest/config'
import { loadEnv } from 'vite'

// Talks to the real AI provider with the demo account's key, so it is kept
// out of `npm test`.
export default defineConfig(() => ({
  resolve: {
    tsconfigPaths: true,
    alias: { '@app-messages': new URL('../messages/es.json', import.meta.url).pathname },
  },
  test: {
    root: new URL('..', import.meta.url).pathname,
    environment: 'node',
    include: ['demo/bot.eval.ts'],
    env: loadEnv('', process.cwd(), ''),
    maxConcurrency: 4,
    testTimeout: 600_000,
  },
}))
