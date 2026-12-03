import { NextFunction, Request, Response } from 'express';
import { sendSuccess } from '../../utils/response';
import { CreateBookInput, ListBooksQuery, UpdateBookInput } from './books.schema';
import {
  createBook,
  getBookById,
  listBooks,
  restoreBook,
  softDeleteBook,
  updateBook,
} from './books.service';

export async function listBooksController(
  req: Request,
  res: Response,
  next: NextFunction
): Promise<void> {
  try {
    const result = await listBooks(req.query as unknown as ListBooksQuery);
    sendSuccess(res, {
      message: 'Books retrieved successfully',
      data: result.items,
      meta: result.meta,
    });
  } catch (error) {
    next(error);
  }
}

export async function getBookController(
  req: Request,
  res: Response,
  next: NextFunction
): Promise<void> {
  try {
    const book = await getBookById(req.params.id);
    sendSuccess(res, {
      message: 'Book retrieved successfully',
      data: book,
    });
  } catch (error) {
    next(error);
  }
}

export async function createBookController(
  req: Request,
  res: Response,
  next: NextFunction
): Promise<void> {
  try {
    const book = await createBook(req.body as CreateBookInput);
    sendSuccess(res, {
      statusCode: 201,
      message: 'Book created successfully',
      data: book,
    });
  } catch (error) {
    next(error);
  }
}

export async function updateBookController(
  req: Request,
  res: Response,
  next: NextFunction
): Promise<void> {
  try {
    const book = await updateBook(req.params.id, req.body as UpdateBookInput);
    sendSuccess(res, {
      message: 'Book updated successfully',
      data: book,
    });
  } catch (error) {
    next(error);
  }
}

export async function deleteBookController(
  req: Request,
  res: Response,
  next: NextFunction
): Promise<void> {
  try {
    await softDeleteBook(req.params.id);
    sendSuccess(res, {
      message: 'Book soft-deleted successfully',
      data: null,
    });
  } catch (error) {
    next(error);
  }
}

export async function restoreBookController(
  req: Request,
  res: Response,
  next: NextFunction
): Promise<void> {
  try {
    const book = await restoreBook(req.params.id);
    sendSuccess(res, {
      message: 'Book restored successfully',
      data: book,
    });
  } catch (error) {
    next(error);
  }
}
