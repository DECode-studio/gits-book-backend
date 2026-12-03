import { Prisma } from '@prisma/client';
import { prisma } from '../../config/prisma';
import { AppError } from '../../utils/appError';
import { buildPaginationMeta, parsePagination } from '../../utils/pagination';
import {
  CreatePublisherInput,
  ListPublishersQuery,
  UpdatePublisherInput,
} from './publishers.schema';

async function ensureUniqueActivePublisherName(name: string, excludeId?: string) {
  const existing = await prisma.publisher.findFirst({
    where: {
      name: { equals: name, mode: 'insensitive' },
      deletedAt: null,
      ...(excludeId ? { id: { not: excludeId } } : {}),
    },
  });

  if (existing) {
    throw new AppError('A publisher with this name already exists', 409, 'PUBLISHER_EXISTS', [
      { field: 'name', message: 'Publisher name is already taken' },
    ]);
  }
}

export async function listPublishers(query: ListPublishersQuery) {
  const { page, limit, skip, take } = parsePagination(query.page, query.limit);

  const where: Prisma.PublisherWhereInput = {
    deletedAt: null,
  };

  if (query.search) {
    where.OR = [
      { name: { contains: query.search, mode: 'insensitive' } },
      { address: { contains: query.search, mode: 'insensitive' } },
      { email: { contains: query.search, mode: 'insensitive' } },
    ];
  }

  const orderBy: Prisma.PublisherOrderByWithRelationInput = {
    [query.sortBy]: query.sortOrder,
  };

  const [items, total] = await Promise.all([
    prisma.publisher.findMany({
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
    prisma.publisher.count({ where }),
  ]);

  return {
    items,
    meta: buildPaginationMeta(page, limit, total),
  };
}

export async function getPublisherById(id: string) {
  const publisher = await prisma.publisher.findFirst({
    where: { id, deletedAt: null },
    include: {
      books: {
        where: { deletedAt: null },
        orderBy: { publishedYear: 'desc' },
        include: {
          author: {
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

  if (!publisher) {
    throw new AppError('Publisher not found', 404, 'PUBLISHER_NOT_FOUND');
  }

  return publisher;
}

export async function createPublisher(input: CreatePublisherInput) {
  await ensureUniqueActivePublisherName(input.name);

  return prisma.publisher.create({
    data: {
      name: input.name,
      address: input.address ?? null,
      website: input.website ?? null,
      email: input.email ?? null,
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

export async function updatePublisher(id: string, input: UpdatePublisherInput) {
  const existing = await prisma.publisher.findFirst({
    where: { id, deletedAt: null },
  });

  if (!existing) {
    throw new AppError('Publisher not found', 404, 'PUBLISHER_NOT_FOUND');
  }

  if (input.name !== undefined) {
    await ensureUniqueActivePublisherName(input.name, id);
  }

  const data: Prisma.PublisherUpdateInput = {};
  if (input.name !== undefined) data.name = input.name;
  if (input.address !== undefined) data.address = input.address;
  if (input.website !== undefined) data.website = input.website;
  if (input.email !== undefined) data.email = input.email;

  return prisma.publisher.update({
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

export async function softDeletePublisher(id: string) {
  const existing = await prisma.publisher.findFirst({
    where: { id, deletedAt: null },
  });

  if (!existing) {
    throw new AppError('Publisher not found', 404, 'PUBLISHER_NOT_FOUND');
  }

  const activeBookCount = await prisma.book.count({
    where: { publisherId: id, deletedAt: null },
  });

  if (activeBookCount > 0) {
    throw new AppError(
      `Cannot delete publisher because ${activeBookCount} active book(s) still reference this publisher`,
      409,
      'PUBLISHER_HAS_BOOKS'
    );
  }

  return prisma.publisher.update({
    where: { id },
    data: { deletedAt: new Date() },
  });
}

export async function restorePublisher(id: string) {
  const existing = await prisma.publisher.findUnique({
    where: { id },
  });

  if (!existing) {
    throw new AppError('Publisher not found', 404, 'PUBLISHER_NOT_FOUND');
  }

  if (existing.deletedAt !== null) {
    await ensureUniqueActivePublisherName(existing.name, id);
  }

  return prisma.publisher.update({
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
