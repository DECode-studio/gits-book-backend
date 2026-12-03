import { z } from 'zod';

const UPLOAD_COVER_PATH_REGEX = /^\/uploads\/covers\/[a-zA-Z0-9._-]+$/;

const optionalTrimmedString = (max: number) =>
  z
    .union([z.string(), z.null()])
    .optional()
    .transform((val) => {
      if (val === undefined) return undefined;
      if (val === null) return null;
      const trimmed = val.trim();
      return trimmed.length === 0 ? null : trimmed;
    })
    .refine((val) => val === undefined || val === null || val.length <= max, {
      message: `Must be at most ${max} characters`,
    });

const optionalPositiveInt = z.preprocess(
  (val) => {
    if (val === '' || val === undefined) return undefined;
    if (val === null) return null;
    return val;
  },
  z
    .union([z.coerce.number().int().min(1, 'Pages must be at least 1').max(50000), z.null()])
    .optional()
);

const optionalCoverUrl = z
  .union([z.string(), z.null()])
  .optional()
  .transform((val, ctx) => {
    if (val === undefined) return undefined;
    if (val === null) return null;
    const trimmed = val.trim();
    if (trimmed.length === 0) return null;

    if (UPLOAD_COVER_PATH_REGEX.test(trimmed)) {
      return trimmed;
    }

    try {
      const parsed = new URL(trimmed);
      if (!['http:', 'https:'].includes(parsed.protocol)) {
        ctx.addIssue({
          code: z.ZodIssueCode.custom,
          message: 'Cover URL must start with http://, https://, or be an uploaded cover path',
        });
        return z.NEVER;
      }
      return trimmed;
    } catch {
      ctx.addIssue({
        code: z.ZodIssueCode.custom,
        message: 'Cover URL must be a valid image URL or uploaded cover path',
      });
      return z.NEVER;
    }
  });

export const bookIdParamSchema = z.object({
  id: z.string().uuid('Invalid book ID format'),
});

export const listBooksQuerySchema = z.object({
  page: z.coerce.number().int().min(1).default(1),
  limit: z.coerce.number().int().min(1).max(100).default(10),
  search: z.string().trim().optional(),
  authorId: z.string().uuid('Invalid authorId filter').optional(),
  publisherId: z.string().uuid('Invalid publisherId filter').optional(),
  publishedYear: z.coerce.number().int().min(1000).max(2100).optional(),
  sortBy: z
    .enum(['title', 'publishedYear', 'isbn', 'createdAt', 'updatedAt'])
    .default('createdAt'),
  sortOrder: z.enum(['asc', 'desc']).default('desc'),
});

export const createBookSchema = z.object({
  title: z
    .string({ required_error: 'Title is required' })
    .trim()
    .min(1, 'Title is required')
    .max(255, 'Title must be at most 255 characters'),
  isbn: z
    .string({ required_error: 'ISBN is required' })
    .trim()
    .min(5, 'ISBN must be at least 5 characters')
    .max(30, 'ISBN must be at most 30 characters'),
  publishedYear: z.coerce
    .number({ required_error: 'Published year is required' })
    .int('Published year must be an integer')
    .min(1000, 'Published year must be >= 1000')
    .max(new Date().getFullYear() + 5, 'Published year is too far in the future'),
  description: optionalTrimmedString(3000),
  pages: optionalPositiveInt,
  coverUrl: optionalCoverUrl,
  authorId: z
    .string({ required_error: 'Author is required' })
    .uuid('Invalid author ID format'),
  publisherId: z
    .string({ required_error: 'Publisher is required' })
    .uuid('Invalid publisher ID format'),
});

export const updateBookSchema = createBookSchema.partial();

export type ListBooksQuery = z.infer<typeof listBooksQuerySchema>;
export type CreateBookInput = z.infer<typeof createBookSchema>;
export type UpdateBookInput = z.infer<typeof updateBookSchema>;
