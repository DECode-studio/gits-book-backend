import { Prisma } from '@prisma/client';
import { prisma } from '../../config/prisma';
import { AppError } from '../../utils/appError';
import { buildPaginationMeta, parsePagination } from '../../utils/pagination';
import {
  CreateAuthorInput,
  ListAuthorsQuery,
  UpdateAuthorInput,
} from './authors.schema';

export async function listAuthors(query: ListAuthorsQuery) {
  const { page, limit, skip, take } = parsePagination(query.page, query.limit);

  const where: Prisma.AuthorWhereInput = {
    deletedAt: null,
  };

  if (query.search) {
    where.OR = [
      { name: { contains: query.search, mode: 'insensitive' } },
      { bio: { contains: query.search, mode: 'insensitive' } },
      { nationality: { contains: query.search, mode: 'insensitive' } },
    ];
  }

  if (query.nationality) {
    where.nationality = { equals: query.nationality, mode: 'insensitive' };
  }

  const orderBy: Prisma.AuthorOrderByWithRelationInput = {
    [query.sortBy]: query.sortOrder,
  };

  const [items, total] = await Promise.all([
    prisma.author.findMany({
      where,
      skip,
      take,
      orderBy,
      include: {
        _count: {
          select: {
            books: {
              where: { deletedAt: null },
            },
          },
        },
      },
    }),
    prisma.author.count({ where }),
  ]);

  return {
    items,
    meta: buildPaginationMeta(page, limit, total),
  };
}

export async function getAuthorById(id: string) {
  const author = await prisma.author.findFirst({
    where: { id, deletedAt: null },
    include: {
      books: {
        where: { deletedAt: null },
        orderBy: { publishedYear: 'desc' },
        include: {
          publisher: {
            select: { id: true, name: true },
          },
        },
      },
      _count: {
        select: {
          books: {
            where: { deletedAt: null },
          },
        },
      },
    },
  });

  if (!author) {
    throw new AppError('Author not found', 404, 'AUTHOR_NOT_FOUND');
  }

  return author;
}

export async function createAuthor(input: CreateAuthorInput) {
  return prisma.author.create({
    data: {
      name: input.name,
      bio: input.bio ?? null,
      nationality: input.nationality ?? null,
      birthDate: input.birthDate ?? null,
    },
    include: {
      _count: {
        select: {
          books: {
            where: { deletedAt: null },
          },
        },
      },
    },
  });
}

export async function updateAuthor(id: string, input: UpdateAuthorInput) {
  const existing = await prisma.author.findFirst({
    where: { id, deletedAt: null },
  });

  if (!existing) {
    throw new AppError('Author not found', 404, 'AUTHOR_NOT_FOUND');
  }

  const data: Prisma.AuthorUpdateInput = {};
  if (input.name !== undefined) data.name = input.name;
  if (input.bio !== undefined) data.bio = input.bio;
  if (input.nationality !== undefined) data.nationality = input.nationality;
  if (input.birthDate !== undefined) data.birthDate = input.birthDate;

  return prisma.author.update({
    where: { id },
    data,
    include: {
      _count: {
        select: {
          books: {
            where: { deletedAt: null },
          },
        },
      },
    },
  });
}

export async function softDeleteAuthor(id: string) {
  const existing = await prisma.author.findFirst({
    where: { id, deletedAt: null },
  });

  if (!existing) {
    throw new AppError('Author not found', 404, 'AUTHOR_NOT_FOUND');
  }

  const activeBookCount = await prisma.book.count({
    where: { authorId: id, deletedAt: null },
  });

  if (activeBookCount > 0) {
    throw new AppError(
      `Cannot delete author because ${activeBookCount} active book(s) still reference this author`,
      409,
      'AUTHOR_HAS_BOOKS'
    );
  }

  return prisma.author.update({
    where: { id },
    data: { deletedAt: new Date() },
  });
}

export async function restoreAuthor(id: string) {
  const existing = await prisma.author.findUnique({
    where: { id },
  });

  if (!existing) {
    throw new AppError('Author not found', 404, 'AUTHOR_NOT_FOUND');
  }

  return prisma.author.update({
    where: { id },
    data: { deletedAt: null },
    include: {
      _count: {
        select: {
          books: {
            where: { deletedAt: null },
          },
        },
      },
    },
  });
}
