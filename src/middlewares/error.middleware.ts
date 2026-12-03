import { NextFunction, Request, Response } from 'express';
import { Prisma } from '@prisma/client';
import multer from 'multer';
import { ZodError } from 'zod';
import { env } from '../config/env';
import { AppError } from '../utils/appError';
import { sendError } from '../utils/response';
import { formatZodErrors } from './validate.middleware';

export function notFoundMiddleware(req: Request, res: Response): Response {
  return sendError(res, {
    statusCode: 404,
    message: `Route ${req.method} ${req.originalUrl} not found`,
    errorCode: 'ROUTE_NOT_FOUND',
  });
}

export function errorMiddleware(
  err: unknown,
  _req: Request,
  res: Response,
  _next: NextFunction
): Response {
  if (err instanceof AppError) {
    return sendError(res, {
      statusCode: err.statusCode,
      message: err.message,
      errorCode: err.errorCode,
      errors: err.errors,
    });
  }

  if (err instanceof ZodError) {
    return sendError(res, {
      statusCode: 400,
      message: 'Validation failed',
      errorCode: 'VALIDATION_ERROR',
      errors: formatZodErrors(err),
    });
  }

  if (err instanceof multer.MulterError) {
    const message =
      err.code === 'LIMIT_FILE_SIZE'
        ? `File size exceeds maximum limit of ${env.UPLOAD_MAX_SIZE_MB}MB`
        : err.message;
    return sendError(res, {
      statusCode: 400,
      message,
      errorCode: 'UPLOAD_ERROR',
      errors: [{ field: 'file', message }],
    });
  }

  if (err instanceof Prisma.PrismaClientKnownRequestError) {
    if (err.code === 'P2002') {
      const target = Array.isArray(err.meta?.target)
        ? err.meta.target.join(', ')
        : 'record';
      return sendError(res, {
        statusCode: 409,
        message: `A record with this ${target} already exists`,
        errorCode: 'CONFLICT',
      });
    }

    if (err.code === 'P2025') {
      return sendError(res, {
        statusCode: 404,
        message: 'Requested record was not found',
        errorCode: 'NOT_FOUND',
      });
    }

    if (err.code === 'P2003') {
      return sendError(res, {
        statusCode: 409,
        message: 'Cannot modify or delete record because it is referenced by other records',
        errorCode: 'FOREIGN_KEY_CONFLICT',
      });
    }
  }

  if (env.NODE_ENV !== 'test') {
    console.error('Unhandled error:', err);
  }

  return sendError(res, {
    statusCode: 500,
    message: 'Internal server error',
    errorCode: 'INTERNAL_SERVER_ERROR',
  });
}
