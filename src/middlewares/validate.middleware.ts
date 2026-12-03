import { NextFunction, Request, Response } from 'express';
import { AnyZodObject, ZodError } from 'zod';
import { AppError, FieldError } from '../utils/appError';

export type ValidationTarget = 'body' | 'query' | 'params';

export function formatZodErrors(error: ZodError, fallbackField = 'input'): FieldError[] {
  return error.issues.map((issue) => ({
    field: issue.path.length > 0 ? issue.path.join('.') : fallbackField,
    message: issue.message,
  }));
}

export function validate(schema: AnyZodObject, target: ValidationTarget = 'body') {
  return (req: Request, _res: Response, next: NextFunction): void => {
    const result = schema.safeParse(req[target]);
    if (!result.success) {
      next(
        new AppError(
          'Validation failed',
          400,
          'VALIDATION_ERROR',
          formatZodErrors(result.error, target)
        )
      );
      return;
    }

    req[target] = result.data;
    next();
  };
}
