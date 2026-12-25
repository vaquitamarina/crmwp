import { describe, expect, it } from 'vitest';

import messages from '../../../messages/es.json';
import { authErrorKey } from './error-key';

describe('authErrorKey', () => {
  it.each([
    [{ code: 'invalid_credentials' }, 'invalidCredentials'],
    [{ code: 'over_email_send_rate_limit' }, 'rateLimited'],
    [{ name: 'AuthRetryableFetchError' }, 'network'],
    [{ name: 'AuthSessionMissingError' }, 'sessionExpired'],
  ])('maps %o to a translated key', (error, key) => {
    expect(authErrorKey(error)).toBe(key);
    expect(messages.AuthErrors).toHaveProperty(key);
  });

  it('returns null for errors without a translation', () => {
    expect(authErrorKey({ code: 'something_new', name: 'AuthApiError' })).toBeNull();
    expect(authErrorKey({})).toBeNull();
  });
});
