import { getT } from '@/lib/i18n/translate'

const t = getT('AuthErrors')

// Supabase Auth error codes → catalogue keys (`AuthErrors`).
// https://supabase.com/docs/guides/auth/debugging/error-codes
const KEY_BY_CODE: Record<string, string> = {
  invalid_credentials: 'invalidCredentials',
  email_not_confirmed: 'emailNotConfirmed',
  user_already_exists: 'userExists',
  email_exists: 'userExists',
  weak_password: 'weakPassword',
  same_password: 'samePassword',
  over_request_rate_limit: 'rateLimited',
  over_email_send_rate_limit: 'rateLimited',
  email_address_invalid: 'invalidEmail',
  signup_disabled: 'signupDisabled',
  session_not_found: 'sessionExpired',
  session_expired: 'sessionExpired',
}

/** Localised text for a Supabase Auth error; unknown codes keep Supabase's own words. */
export function authErrorMessage(error: { name?: string; code?: string; message: string }): string {
  // Fetch failures carry no code, only this name.
  if (error.name === 'AuthRetryableFetchError') return t('network')
  const key = error.code ? KEY_BY_CODE[error.code] : undefined
  return key ? t(key) : error.message
}
