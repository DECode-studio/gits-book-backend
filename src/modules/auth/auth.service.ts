import bcrypt from 'bcryptjs';
import { UserRole } from '@prisma/client';
import { prisma } from '../../config/prisma';
import { AppError } from '../../utils/appError';
import { signAccessToken } from '../../utils/jwt';
import { LoginInput, RegisterInput } from './auth.schema';

export interface SafeUser {
  id: string;
  name: string;
  email: string;
  role: UserRole;
  createdAt: Date;
  updatedAt: Date;
}

const userSelect = {
  id: true,
  name: true,
  email: true,
  role: true,
  createdAt: true,
  updatedAt: true,
} as const;

export async function registerUser(input: RegisterInput): Promise<{
  user: SafeUser;
  token: string;
  expiresAt: Date;
}> {
  const existing = await prisma.user.findUnique({
    where: { email: input.email },
  });

  if (existing) {
    throw new AppError('Email is already registered', 409, 'EMAIL_EXISTS', [
      { field: 'email', message: 'Email is already registered' },
    ]);
  }

  const passwordHash = await bcrypt.hash(input.password, 10);

  const user = await prisma.user.create({
    data: {
      name: input.name,
      email: input.email,
      password: passwordHash,
      role: UserRole.USER,
    },
    select: userSelect,
  });

  const { token, expiresAt } = signAccessToken({
    sub: user.id,
    email: user.email,
    role: user.role,
  });

  return { user, token, expiresAt };
}

export async function loginUser(input: LoginInput): Promise<{
  user: SafeUser;
  token: string;
  expiresAt: Date;
}> {
  const userRecord = await prisma.user.findUnique({
    where: { email: input.email },
  });

  if (!userRecord) {
    throw new AppError('Invalid email or password', 401, 'INVALID_CREDENTIALS');
  }

  const isValid = await bcrypt.compare(input.password, userRecord.password);
  if (!isValid) {
    throw new AppError('Invalid email or password', 401, 'INVALID_CREDENTIALS');
  }

  const { token, expiresAt } = signAccessToken({
    sub: userRecord.id,
    email: userRecord.email,
    role: userRecord.role,
  });

  const user: SafeUser = {
    id: userRecord.id,
    name: userRecord.name,
    email: userRecord.email,
    role: userRecord.role,
    createdAt: userRecord.createdAt,
    updatedAt: userRecord.updatedAt,
  };

  return { user, token, expiresAt };
}

export async function logoutUser(jti: string, expUnixSeconds: number): Promise<void> {
  const expiresAt = new Date(expUnixSeconds * 1000);
  await prisma.revokedToken.upsert({
    where: { jti },
    update: { expiresAt },
    create: { jti, expiresAt },
  });
}

export async function getCurrentUser(userId: string): Promise<SafeUser> {
  const user = await prisma.user.findUnique({
    where: { id: userId },
    select: userSelect,
  });

  if (!user) {
    throw new AppError('User not found', 404, 'NOT_FOUND');
  }

  return user;
}
