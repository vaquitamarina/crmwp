/**
 * Supabase returns auth errors in English only. Map the ones a visitor can
 * actually hit on the sign-in / sign-up / reset forms to a key in the
 * `AuthErrors` namespace; `null` means "no translation, show the original".
 */
const KEY_BY_CODE: Record<string, string> = {
  invalid_credentials: 'invalidCredentials',
  email_not_confirmed: 'emailNotConfirmed',
  user_already_exists: 'userExists',
  email_exists: 'userExists',
  weak_password: 'weakPassword',
  same_password: 'samePassword',
  email_address_invalid: 'invalidEmail',
  signup_disabled: 'signupDisabled',
  email_provider_disabled: 'signupDisabled',
  over_request_rate_limit: 'rateLimited',
  over_email_send_rate_limit: 'rateLimited',
  session_expired: 'sessionExpired',
  session_not_found: 'sessionExpired',
};

export function authErrorKey(error: {
  code?: string;
  name?: string;
}): string | null {
  if (error.code && KEY_BY_CODE[error.code]) return KEY_BY_CODE[error.code];
  if (error.name === 'AuthRetryableFetchError') return 'network';
  if (error.name === 'AuthSessionMissingError') return 'sessionExpired';
  return null;
}
