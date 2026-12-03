import crypto from 'node:crypto';
import jwt, { SignOptions } from 'jsonwebtoken';
import { UserRole } from '@prisma/client';
import { env } from '../config/env';

export interface AccessTokenPayload {
  sub: string;
  email: string;
  role: UserRole;
  jti: string;
  iat?: number;
  exp?: number;
}

export interface SignedTokenResult {
  token: string;
  jti: string;
  expiresAt: Date;
}

export function signAccessToken(input: {
  sub: string;
  email: string;
  role: UserRole;
}): SignedTokenResult {
  const jti = crypto.randomUUID();
  const options: SignOptions = {
    expiresIn: env.JWT_EXPIRES_IN as SignOptions['expiresIn'],
    jwtid: jti,
  };

  const token = jwt.sign(
    {
      sub: input.sub,
      email: input.email,
      role: input.role,
    },
    env.JWT_SECRET,
    options
  );

  const decoded = jwt.decode(token) as jwt.JwtPayload | null;
  const expiresAt = decoded?.exp
    ? new Date(decoded.exp * 1000)
    : new Date(Date.now() + 24 * 60 * 60 * 1000);

  return { token, jti, expiresAt };
}

export function verifyAccessToken(token: string): AccessTokenPayload {
  const decoded = jwt.verify(token, env.JWT_SECRET);
  if (typeof decoded === 'string' || !decoded.sub || !decoded.jti) {
    throw new Error('Invalid token payload');
  }
  return decoded as unknown as AccessTokenPayload;
}
