import { NextFunction, Request, Response } from 'express';
import { sendSuccess } from '../../utils/response';
import {
  CreateAuthorInput,
  ListAuthorsQuery,
  UpdateAuthorInput,
} from './authors.schema';
import {
  createAuthor,
  getAuthorById,
  listAuthors,
  restoreAuthor,
  softDeleteAuthor,
  updateAuthor,
} from './authors.service';

export async function listAuthorsController(
  req: Request,
  res: Response,
  next: NextFunction
): Promise<void> {
  try {
    const result = await listAuthors(req.query as unknown as ListAuthorsQuery);
    sendSuccess(res, {
      message: 'Authors retrieved successfully',
      data: result.items,
      meta: result.meta,
    });
  } catch (error) {
    next(error);
  }
}

export async function getAuthorController(
  req: Request,
  res: Response,
  next: NextFunction
): Promise<void> {
  try {
    const author = await getAuthorById(req.params.id);
    sendSuccess(res, {
      message: 'Author retrieved successfully',
      data: author,
    });
  } catch (error) {
    next(error);
  }
}

export async function createAuthorController(
  req: Request,
  res: Response,
  next: NextFunction
): Promise<void> {
  try {
    const author = await createAuthor(req.body as CreateAuthorInput);
    sendSuccess(res, {
      statusCode: 201,
      message: 'Author created successfully',
      data: author,
    });
  } catch (error) {
    next(error);
  }
}

export async function updateAuthorController(
  req: Request,
  res: Response,
  next: NextFunction
): Promise<void> {
  try {
    const author = await updateAuthor(req.params.id, req.body as UpdateAuthorInput);
    sendSuccess(res, {
      message: 'Author updated successfully',
      data: author,
    });
  } catch (error) {
    next(error);
  }
}

export async function deleteAuthorController(
  req: Request,
  res: Response,
  next: NextFunction
): Promise<void> {
  try {
    await softDeleteAuthor(req.params.id);
    sendSuccess(res, {
      message: 'Author soft-deleted successfully',
      data: null,
    });
  } catch (error) {
    next(error);
  }
}

export async function restoreAuthorController(
  req: Request,
  res: Response,
  next: NextFunction
): Promise<void> {
  try {
    const author = await restoreAuthor(req.params.id);
    sendSuccess(res, {
      message: 'Author restored successfully',
      data: author,
    });
  } catch (error) {
    next(error);
  }
}
