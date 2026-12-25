import { describe, expect, it } from 'vitest'
import { authErrorMessage } from './auth-error-message'

describe('authErrorMessage', () => {
  it('uses the catalogue for known Supabase codes', () => {
    expect(
      authErrorMessage({ code: 'invalid_credentials', message: 'Invalid login credentials' }),
    ).toBe('Incorrect email or password.')
  })

  it('explains a network failure, which has no code', () => {
    expect(authErrorMessage({ name: 'AuthRetryableFetchError', message: 'Failed to fetch' })).toMatch(
      /Could not reach the server/,
    )
  })

  it('falls back to the original message for anything else', () => {
    expect(authErrorMessage({ code: 'brand_new_code', message: 'Something new' })).toBe('Something new')
  })
})
