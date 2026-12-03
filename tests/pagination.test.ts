import { describe, expect, it } from 'vitest';
import { buildPaginationMeta, parsePagination } from '../src/utils/pagination';

describe('Pagination utilities', () => {
  it('uses defaults when inputs are missing or invalid', () => {
    expect(parsePagination(undefined, undefined)).toEqual({
      page: 1,
      limit: 10,
      skip: 0,
      take: 10,
    });

    expect(parsePagination(-3, 'abc')).toEqual({
      page: 1,
      limit: 10,
      skip: 0,
      take: 10,
    });
  });

  it('caps limit at maxLimit and computes skip correctly', () => {
    expect(parsePagination(3, 500, 10, 100)).toEqual({
      page: 3,
      limit: 100,
      skip: 200,
      take: 100,
    });
  });

  it('builds pagination metadata accurately', () => {
    expect(buildPaginationMeta(2, 10, 25)).toEqual({
      page: 2,
      limit: 10,
      total: 25,
      totalPages: 3,
      hasNextPage: true,
      hasPrevPage: true,
    });

    expect(buildPaginationMeta(1, 10, 0)).toEqual({
      page: 1,
      limit: 10,
      total: 0,
      totalPages: 1,
      hasNextPage: false,
      hasPrevPage: false,
    });
  });
});
