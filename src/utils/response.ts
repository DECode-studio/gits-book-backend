import { Response } from 'express';
import { FieldError } from './appError';

export interface PaginationMeta {
  page: number;
  limit: number;
  total: number;
  totalPages: number;
  hasNextPage: boolean;
  hasPrevPage: boolean;
}

interface SuccessOptions<T> {
  statusCode?: number;
  message: string;
  data: T;
  meta?: PaginationMeta;
}

interface ErrorOptions {
  statusCode: number;
  message: string;
  errorCode?: string;
  errors?: FieldError[];
}

export function sendSuccess<T>(res: Response, options: SuccessOptions<T>) {
  const { statusCode = 200, message, data, meta } = options;
  const payload: {
    success: true;
    message: string;
    data: T;
    meta?: PaginationMeta;
  } = {
    success: true,
    message,
    data,
  };

  if (meta !== undefined) {
    payload.meta = meta;
  }

  return res.status(statusCode).json(payload);
}

export function sendError(res: Response, options: ErrorOptions) {
  const { statusCode, message, errorCode = 'ERROR', errors } = options;
  const payload: {
    success: false;
    message: string;
    errorCode: string;
    errors?: FieldError[];
  } = {
    success: false,
    message,
    errorCode,
  };

  if (errors && errors.length > 0) {
    payload.errors = errors;
  }

  return res.status(statusCode).json(payload);
}
