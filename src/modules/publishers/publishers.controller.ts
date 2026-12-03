import { NextFunction, Request, Response } from 'express';
import { sendSuccess } from '../../utils/response';
import {
  CreatePublisherInput,
  ListPublishersQuery,
  UpdatePublisherInput,
} from './publishers.schema';
import {
  createPublisher,
  getPublisherById,
  listPublishers,
  restorePublisher,
  softDeletePublisher,
  updatePublisher,
} from './publishers.service';

export async function listPublishersController(
  req: Request,
  res: Response,
  next: NextFunction
): Promise<void> {
  try {
    const result = await listPublishers(req.query as unknown as ListPublishersQuery);
    sendSuccess(res, {
      message: 'Publishers retrieved successfully',
      data: result.items,
      meta: result.meta,
    });
  } catch (error) {
    next(error);
  }
}

export async function getPublisherController(
  req: Request,
  res: Response,
  next: NextFunction
): Promise<void> {
  try {
    const publisher = await getPublisherById(req.params.id);
    sendSuccess(res, {
      message: 'Publisher retrieved successfully',
      data: publisher,
    });
  } catch (error) {
    next(error);
  }
}

export async function createPublisherController(
  req: Request,
  res: Response,
  next: NextFunction
): Promise<void> {
  try {
    const publisher = await createPublisher(req.body as CreatePublisherInput);
    sendSuccess(res, {
      statusCode: 201,
      message: 'Publisher created successfully',
      data: publisher,
    });
  } catch (error) {
    next(error);
  }
}

export async function updatePublisherController(
  req: Request,
  res: Response,
  next: NextFunction
): Promise<void> {
  try {
    const publisher = await updatePublisher(req.params.id, req.body as UpdatePublisherInput);
    sendSuccess(res, {
      message: 'Publisher updated successfully',
      data: publisher,
    });
  } catch (error) {
    next(error);
  }
}

export async function deletePublisherController(
  req: Request,
  res: Response,
  next: NextFunction
): Promise<void> {
  try {
    await softDeletePublisher(req.params.id);
    sendSuccess(res, {
      message: 'Publisher soft-deleted successfully',
      data: null,
    });
  } catch (error) {
    next(error);
  }
}

export async function restorePublisherController(
  req: Request,
  res: Response,
  next: NextFunction
): Promise<void> {
  try {
    const publisher = await restorePublisher(req.params.id);
    sendSuccess(res, {
      message: 'Publisher restored successfully',
      data: publisher,
    });
  } catch (error) {
    next(error);
  }
}
