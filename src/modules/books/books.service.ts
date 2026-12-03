import { Prisma } from '@prisma/client';
import { prisma } from '../../config/prisma';
import { AppError } from '../../utils/appError';
import { buildPaginationMeta, parsePagination } from '../../utils/pagination';
import { CreateBookInput, ListBooksQuery, UpdateBookInput } from './books.schema';

const bookInclude = {
  author: {
    select: {
      id: true,
      name: true,
      nationality: true,
    },
  },
  publisher: {
    select: {
      id: true,
      name: true,
      website: true,
    },
  },
} as const;

async function ensureActiveAuthor(authorId: string) {
  const author = await prisma.author.findFirst({
    where: { id: authorId, deletedAt: null },
  });
  if (!author) {
    throw new AppError('Selected author was not found or has been deleted', 404, 'AUTHOR_NOT_FOUND', [
      { field: 'authorId', message: 'Selected author does not exist' },
    ]);
  }
}

async function ensureActivePublisher(publisherId: string) {
  const publisher = await prisma.publisher.findFirst({
    where: { id: publisherId, deletedAt: null },
  });
  if (!publisher) {
    throw new AppError(
      'Selected publisher was not found or has been deleted',
      404,
      'PUBLISHER_NOT_FOUND',
      [{ field: 'publisherId', message: 'Selected publisher does not exist' }]
    );
  }
}

async function ensureUniqueActiveIsbn(isbn: string, excludeId?: string) {
  const existing = await prisma.book.findFirst({
    where: {
      isbn: { equals: isbn, mode: 'insensitive' },
      deletedAt: null,
      ...(excludeId ? { id: { not: excludeId } } : {}),
    },
  });
  if (existing) {
    throw new AppError('A book with this ISBN already exists', 409, 'ISBN_EXISTS', [
      { field: 'isbn', message: 'ISBN is already registered to another book' },
    ]);
  }
}

export async function listBooks(query: ListBooksQuery) {
  const { page, limit, skip, take } = parsePagination(query.page, query.limit);

  const where: Prisma.BookWhereInput = {
    deletedAt: null,
    author: { deletedAt: null },
    publisher: { deletedAt: null },
  };

  if (query.authorId) {
    where.authorId = query.authorId;
  }

  if (query.publisherId) {
    where.publisherId = query.publisherId;
  }

  if (query.publishedYear !== undefined) {
    where.publishedYear = query.publishedYear;
  }

  if (query.search) {
    where.OR = [
      { title: { contains: query.search, mode: 'insensitive' } },
      { isbn: { contains: query.search, mode: 'insensitive' } },
      { description: { contains: query.search, mode: 'insensitive' } },
      { author: { name: { contains: query.search, mode: 'insensitive' } } },
      { publisher: { name: { contains: query.search, mode: 'insensitive' } } },
    ];
  }

  const orderBy: Prisma.BookOrderByWithRelationInput = {
    [query.sortBy]: query.sortOrder,
  };

  const [items, total] = await Promise.all([
    prisma.book.findMany({
      where,
      skip,
      take,
      orderBy,
      include: bookInclude,
    }),
    prisma.book.count({ where }),
  ]);

  return {
    items,
    meta: buildPaginationMeta(page, limit, total),
  };
}

export async function getBookById(id: string) {
  const book = await prisma.book.findFirst({
    where: {
      id,
      deletedAt: null,
    },
    include: bookInclude,
  });

  if (!book) {
    throw new AppError('Book not found', 404, 'BOOK_NOT_FOUND');
  }

  return book;
}

export async function createBook(input: CreateBookInput) {
  await Promise.all([
    ensureActiveAuthor(input.authorId),
    ensureActivePublisher(input.publisherId),
    ensureUniqueActiveIsbn(input.isbn),
  ]);

  return prisma.book.create({
    data: {
      title: input.title,
      isbn: input.isbn,
      publishedYear: input.publishedYear,
      description: input.description ?? null,
      pages: input.pages ?? null,
      coverUrl: input.coverUrl ?? null,
      authorId: input.authorId,
      publisherId: input.publisherId,
    },
    include: bookInclude,
  });
}

export async function updateBook(id: string, input: UpdateBookInput) {
  const existing = await prisma.book.findFirst({
    where: { id, deletedAt: null },
  });

  if (!existing) {
    throw new AppError('Book not found', 404, 'BOOK_NOT_FOUND');
  }

  const checks: Promise<void>[] = [];
  if (input.authorId !== undefined) checks.push(ensureActiveAuthor(input.authorId));
  if (input.publisherId !== undefined) checks.push(ensureActivePublisher(input.publisherId));
  if (input.isbn !== undefined) checks.push(ensureUniqueActiveIsbn(input.isbn, id));
  await Promise.all(checks);

  const data: Prisma.BookUpdateInput = {};
  if (input.title !== undefined) data.title = input.title;
  if (input.isbn !== undefined) data.isbn = input.isbn;
  if (input.publishedYear !== undefined) data.publishedYear = input.publishedYear;
  if (input.description !== undefined) data.description = input.description;
  if (input.pages !== undefined) data.pages = input.pages;
  if (input.coverUrl !== undefined) data.coverUrl = input.coverUrl;
  if (input.authorId !== undefined) data.author = { connect: { id: input.authorId } };
  if (input.publisherId !== undefined) data.publisher = { connect: { id: input.publisherId } };

  return prisma.book.update({
    where: { id },
    data,
    include: bookInclude,
  });
}

export async function softDeleteBook(id: string) {
  const existing = await prisma.book.findFirst({
    where: { id, deletedAt: null },
  });

  if (!existing) {
    throw new AppError('Book not found', 404, 'BOOK_NOT_FOUND');
  }

  return prisma.book.update({
    where: { id },
    data: { deletedAt: new Date() },
  });
}

export async function restoreBook(id: string) {
  const existing = await prisma.book.findUnique({
    where: { id },
  });

  if (!existing) {
    throw new AppError('Book not found', 404, 'BOOK_NOT_FOUND');
  }

  if (existing.deletedAt !== null) {
    await Promise.all([
      ensureActiveAuthor(existing.authorId),
      ensureActivePublisher(existing.publisherId),
      ensureUniqueActiveIsbn(existing.isbn, id),
    ]);
  }

  return prisma.book.update({
    where: { id },
    data: { deletedAt: null },
    include: bookInclude,
  });
}
