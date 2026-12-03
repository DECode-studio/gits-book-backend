import { beforeEach, describe, expect, it, vi } from 'vitest';
import request from 'supertest';
import bcrypt from 'bcryptjs';
import { UserRole } from '@prisma/client';

const { prismaMock } = vi.hoisted(() => ({
  prismaMock: {
    user: {
      findUnique: vi.fn(),
      create: vi.fn(),
    },
    revokedToken: {
      findUnique: vi.fn(),
      upsert: vi.fn(),
    },
    author: {
      findMany: vi.fn(),
      findFirst: vi.fn(),
      findUnique: vi.fn(),
      count: vi.fn(),
      create: vi.fn(),
      update: vi.fn(),
    },
    publisher: {
      findMany: vi.fn(),
      findFirst: vi.fn(),
      findUnique: vi.fn(),
      count: vi.fn(),
      create: vi.fn(),
      update: vi.fn(),
    },
    book: {
      findMany: vi.fn(),
      findFirst: vi.fn(),
      findUnique: vi.fn(),
      count: vi.fn(),
      create: vi.fn(),
      update: vi.fn(),
    },
    $disconnect: vi.fn(),
  },
}));

vi.mock('../src/config/prisma', () => ({
  prisma: prismaMock,
}));

import app from '../src/app';
import { signAccessToken } from '../src/utils/jwt';

const USER_ID = '11111111-1111-4111-8111-111111111101';
const AUTHOR_ID = '22222222-2222-4222-8222-222222222201';
const PUBLISHER_ID = '33333333-3333-4333-8333-333333333301';
const BOOK_ID = '44444444-4444-4444-8444-444444444401';

describe('Backend API integration tests (mocked Prisma)', () => {
  beforeEach(() => {
    vi.clearAllMocks();
    prismaMock.revokedToken.findUnique.mockResolvedValue(null);
    prismaMock.user.findUnique.mockResolvedValue({
      id: USER_ID,
      name: 'Catalog Admin',
      email: 'admin@gitsbooks.com',
      role: UserRole.ADMIN,
      createdAt: new Date(),
      updatedAt: new Date(),
    });
  });

  it('GET /health returns 200 ok', async () => {
    const res = await request(app).get('/health');
    expect(res.status).toBe(200);
    expect(res.body.success).toBe(true);
    expect(res.body.data.status).toBe('ok');
  });

  it('POST /api/v1/auth/register validates input and registers user', async () => {
    const badRes = await request(app).post('/api/v1/auth/register').send({
      name: 'A',
      email: 'not-an-email',
      password: '123',
    });
    expect(badRes.status).toBe(400);
    expect(badRes.body.errorCode).toBe('VALIDATION_ERROR');

    prismaMock.user.findUnique.mockResolvedValueOnce(null);
    prismaMock.user.create.mockResolvedValueOnce({
      id: USER_ID,
      name: 'Jane Doe',
      email: 'jane@example.com',
      role: UserRole.USER,
      createdAt: new Date(),
      updatedAt: new Date(),
    });

    const okRes = await request(app).post('/api/v1/auth/register').send({
      name: 'Jane Doe',
      email: 'jane@example.com',
      password: 'Password123!',
    });

    expect(okRes.status).toBe(201);
    expect(okRes.body.success).toBe(true);
    expect(okRes.body.data.token).toBeTypeOf('string');
    expect(okRes.body.data.user.email).toBe('jane@example.com');
  });

  it('POST /api/v1/auth/login returns JWT for valid credentials', async () => {
    const hash = await bcrypt.hash('Password123!', 4);
    prismaMock.user.findUnique.mockResolvedValueOnce({
      id: USER_ID,
      name: 'Catalog Admin',
      email: 'admin@gitsbooks.com',
      password: hash,
      role: UserRole.ADMIN,
      createdAt: new Date(),
      updatedAt: new Date(),
    });

    const res = await request(app).post('/api/v1/auth/login').send({
      email: 'admin@gitsbooks.com',
      password: 'Password123!',
    });

    expect(res.status).toBe(200);
    expect(res.body.data.token).toBeTypeOf('string');
  });

  it('rejects protected routes without token and revokes token on logout', async () => {
    const unauth = await request(app).get('/api/v1/auth/me');
    expect(unauth.status).toBe(401);

    const { token, jti } = signAccessToken({
      sub: USER_ID,
      email: 'admin@gitsbooks.com',
      role: UserRole.ADMIN,
    });

    prismaMock.revokedToken.upsert.mockResolvedValueOnce({ id: 'rev-1', jti });

    const logoutRes = await request(app)
      .post('/api/v1/auth/logout')
      .set('Authorization', `Bearer ${token}`);
    expect(logoutRes.status).toBe(200);

    prismaMock.revokedToken.findUnique.mockResolvedValueOnce({ id: 'rev-1', jti });

    const afterLogout = await request(app)
      .get('/api/v1/auth/me')
      .set('Authorization', `Bearer ${token}`);
    expect(afterLogout.status).toBe(401);
    expect(afterLogout.body.errorCode).toBe('TOKEN_REVOKED');
  });

  it('POST /api/v1/books supports both external URL and uploaded cover paths', async () => {
    const { token } = signAccessToken({
      sub: USER_ID,
      email: 'admin@gitsbooks.com',
      role: UserRole.ADMIN,
    });

    prismaMock.author.findFirst.mockResolvedValue({ id: AUTHOR_ID, deletedAt: null });
    prismaMock.publisher.findFirst.mockResolvedValue({ id: PUBLISHER_ID, deletedAt: null });
    prismaMock.book.findFirst.mockResolvedValue(null);
    prismaMock.book.create.mockImplementation(async ({ data }: { data: Record<string, unknown> }) => ({
      id: BOOK_ID,
      ...data,
      author: { id: AUTHOR_ID, name: 'Author One', nationality: 'Indonesian' },
      publisher: { id: PUBLISHER_ID, name: 'Publisher One', website: null },
    }));

    const uploadedCoverRes = await request(app)
      .post('/api/v1/books')
      .set('Authorization', `Bearer ${token}`)
      .send({
        title: 'Uploaded Cover Book',
        isbn: '978-1234567890',
        publishedYear: 2024,
        coverUrl: '/uploads/covers/sample-cover.png',
        authorId: AUTHOR_ID,
        publisherId: PUBLISHER_ID,
      });

    expect(uploadedCoverRes.status).toBe(201);
    expect(uploadedCoverRes.body.data.coverUrl).toBe('/uploads/covers/sample-cover.png');

    const badCoverRes = await request(app)
      .post('/api/v1/books')
      .set('Authorization', `Bearer ${token}`)
      .send({
        title: 'Invalid Cover Book',
        isbn: '978-1234567891',
        publishedYear: 2024,
        coverUrl: 'not-a-url-or-upload-path',
        authorId: AUTHOR_ID,
        publisherId: PUBLISHER_ID,
      });

    expect(badCoverRes.status).toBe(400);
    expect(badCoverRes.body.errorCode).toBe('VALIDATION_ERROR');
  });

  it('DELETE /api/v1/books/:id performs soft delete and DELETE /api/v1/authors/:id blocks when books exist', async () => {
    const { token } = signAccessToken({
      sub: USER_ID,
      email: 'admin@gitsbooks.com',
      role: UserRole.ADMIN,
    });

    prismaMock.book.findFirst.mockResolvedValueOnce({ id: BOOK_ID, deletedAt: null });
    prismaMock.book.update.mockResolvedValueOnce({ id: BOOK_ID, deletedAt: new Date() });

    const delBook = await request(app)
      .delete(`/api/v1/books/${BOOK_ID}`)
      .set('Authorization', `Bearer ${token}`);

    expect(delBook.status).toBe(200);
    expect(prismaMock.book.update).toHaveBeenCalledWith(
      expect.objectContaining({
        where: { id: BOOK_ID },
        data: expect.objectContaining({ deletedAt: expect.any(Date) }),
      })
    );

    prismaMock.author.findFirst.mockResolvedValueOnce({ id: AUTHOR_ID, deletedAt: null });
    prismaMock.book.count.mockResolvedValueOnce(2);

    const delAuthorBlocked = await request(app)
      .delete(`/api/v1/authors/${AUTHOR_ID}`)
      .set('Authorization', `Bearer ${token}`);

    expect(delAuthorBlocked.status).toBe(409);
    expect(delAuthorBlocked.body.errorCode).toBe('AUTHOR_HAS_BOOKS');
  });
});
