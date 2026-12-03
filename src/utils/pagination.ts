import { PaginationMeta } from './response';

export interface ParsedPagination {
  page: number;
  limit: number;
  skip: number;
  take: number;
}

export function parsePagination(
  pageInput?: unknown,
  limitInput?: unknown,
  defaultLimit = 10,
  maxLimit = 100
): ParsedPagination {
  const rawPage = Number(pageInput);
  const rawLimit = Number(limitInput);

  const page = Number.isFinite(rawPage) && rawPage >= 1 ? Math.floor(rawPage) : 1;
  const limit =
    Number.isFinite(rawLimit) && rawLimit >= 1
      ? Math.min(Math.floor(rawLimit), maxLimit)
      : defaultLimit;

  return {
    page,
    limit,
    skip: (page - 1) * limit,
    take: limit,
  };
}

export function buildPaginationMeta(
  page: number,
  limit: number,
  total: number
): PaginationMeta {
  const totalPages = Math.max(1, Math.ceil(total / limit));
  return {
    page,
    limit,
    total,
    totalPages,
    hasNextPage: page < totalPages,
    hasPrevPage: page > 1,
  };
}
