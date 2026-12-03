import { describe, expect, it } from 'vitest';
import { UserRole } from '@prisma/client';
import { signAccessToken, verifyAccessToken } from '../src/utils/jwt';

describe('JWT utilities', () => {
  it('signs and verifies an access token with jti and role', () => {
    const { token, jti, expiresAt } = signAccessToken({
      sub: '11111111-1111-4111-8111-111111111101',
      email: 'admin@gitsbooks.com',
      role: UserRole.ADMIN,
    });

    expect(token).toBeTypeOf('string');
    expect(jti).toBeTypeOf('string');
    expect(expiresAt).toBeInstanceOf(Date);

    const decoded = verifyAccessToken(token);
    expect(decoded.sub).toBe('11111111-1111-4111-8111-111111111101');
    expect(decoded.email).toBe('admin@gitsbooks.com');
    expect(decoded.role).toBe(UserRole.ADMIN);
    expect(decoded.jti).toBe(jti);
  });

  it('throws on tampered or invalid tokens', () => {
    expect(() => verifyAccessToken('invalid.jwt.token')).toThrow();
  });
});
