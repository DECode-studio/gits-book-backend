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

const optionalUrlString = z
  .union([z.string(), z.null()])
  .optional()
  .transform((val, ctx) => {
    if (val === undefined) return undefined;
    if (val === null) return null;
    const trimmed = val.trim();
    if (trimmed.length === 0) return null;
    try {
      const parsed = new URL(trimmed);
      if (!['http:', 'https:'].includes(parsed.protocol)) {
        ctx.addIssue({
          code: z.ZodIssueCode.custom,
          message: 'Website URL must start with http:// or https://',
        });
        return z.NEVER;
      }
      return trimmed;
    } catch {
      ctx.addIssue({
        code: z.ZodIssueCode.custom,
        message: 'Invalid website URL format',
      });
      return z.NEVER;
    }
  });

const optionalEmailString = z
  .union([z.string(), z.null()])
  .optional()
  .transform((val, ctx) => {
    if (val === undefined) return undefined;
    if (val === null) return null;
    const trimmed = val.trim().toLowerCase();
    if (trimmed.length === 0) return null;
    const emailCheck = z.string().email().safeParse(trimmed);
    if (!emailCheck.success) {
      ctx.addIssue({
        code: z.ZodIssueCode.custom,
        message: 'Invalid email address',
      });
      return z.NEVER;
    }
    return trimmed;
  });

export const publisherIdParamSchema = z.object({
  id: z.string().uuid('Invalid publisher ID format'),
});

export const listPublishersQuerySchema = z.object({
  page: z.coerce.number().int().min(1).default(1),
  limit: z.coerce.number().int().min(1).max(100).default(10),
  search: z.string().trim().optional(),
  sortBy: z.enum(['name', 'createdAt', 'updatedAt']).default('createdAt'),
  sortOrder: z.enum(['asc', 'desc']).default('desc'),
});

export const createPublisherSchema = z.object({
  name: z
    .string({ required_error: 'Publisher name is required' })
    .trim()
    .min(2, 'Publisher name must be at least 2 characters')
    .max(150, 'Publisher name must be at most 150 characters'),
  address: optionalTrimmedString(500),
  website: optionalUrlString,
  email: optionalEmailString,
});

export const updatePublisherSchema = createPublisherSchema.partial();

export type ListPublishersQuery = z.infer<typeof listPublishersQuerySchema>;
export type CreatePublisherInput = z.infer<typeof createPublisherSchema>;
export type UpdatePublisherInput = z.infer<typeof updatePublisherSchema>;
