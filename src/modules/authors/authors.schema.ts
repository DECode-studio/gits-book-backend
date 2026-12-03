import { z } from 'zod';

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

const optionalDateString = z
  .union([z.string(), z.null()])
  .optional()
  .transform((val, ctx) => {
    if (val === undefined) return undefined;
    if (val === null) return null;
    const trimmed = val.trim();
    if (trimmed.length === 0) return null;
    const date = new Date(trimmed);
    if (Number.isNaN(date.getTime())) {
      ctx.addIssue({
        code: z.ZodIssueCode.custom,
        message: 'Invalid birth date format (use YYYY-MM-DD or ISO-8601)',
      });
      return z.NEVER;
    }
    if (date > new Date()) {
      ctx.addIssue({
        code: z.ZodIssueCode.custom,
        message: 'Birth date cannot be in the future',
      });
      return z.NEVER;
    }
    return date;
  });

export const authorIdParamSchema = z.object({
  id: z.string().uuid('Invalid author ID format'),
});

export const listAuthorsQuerySchema = z.object({
  page: z.coerce.number().int().min(1).default(1),
  limit: z.coerce.number().int().min(1).max(100).default(10),
  search: z.string().trim().optional(),
  nationality: z.string().trim().optional(),
  sortBy: z.enum(['name', 'nationality', 'createdAt', 'updatedAt']).default('createdAt'),
  sortOrder: z.enum(['asc', 'desc']).default('desc'),
});

export const createAuthorSchema = z.object({
  name: z
    .string({ required_error: 'Author name is required' })
    .trim()
    .min(2, 'Author name must be at least 2 characters')
    .max(150, 'Author name must be at most 150 characters'),
  bio: optionalTrimmedString(2000),
  nationality: optionalTrimmedString(100),
  birthDate: optionalDateString,
});

export const updateAuthorSchema = createAuthorSchema.partial();

export type ListAuthorsQuery = z.infer<typeof listAuthorsQuerySchema>;
export type CreateAuthorInput = z.infer<typeof createAuthorSchema>;
export type UpdateAuthorInput = z.infer<typeof updateAuthorSchema>;
