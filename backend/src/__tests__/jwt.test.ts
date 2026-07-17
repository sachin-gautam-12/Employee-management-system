process.env.JWT_ACCESS_SECRET = 'test_access_secret';
process.env.JWT_REFRESH_SECRET = 'test_refresh_secret';

import { signAccessToken, signRefreshToken, verifyAccessToken, verifyRefreshToken } from '../utils/jwt';

describe('JWT utilities', () => {
  it('signs and verifies an access token round-trip', () => {
    const token = signAccessToken({ userId: 'user123', role: 'employee' });
    const decoded = verifyAccessToken(token);
    expect(decoded.userId).toBe('user123');
    expect(decoded.role).toBe('employee');
  });

  it('signs and verifies a refresh token round-trip', () => {
    const token = signRefreshToken({ userId: 'user123' });
    const decoded = verifyRefreshToken(token);
    expect(decoded.userId).toBe('user123');
  });

  it('throws when verifying a tampered access token', () => {
    const token = signAccessToken({ userId: 'user123', role: 'employee' });
    const tampered = token.slice(0, -2) + 'xx';
    expect(() => verifyAccessToken(tampered)).toThrow();
  });
});
