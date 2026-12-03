import { Router } from 'express';
import { authenticate } from '../../middlewares/auth.middleware';
import { validate } from '../../middlewares/validate.middleware';
import {
  createPublisherController,
  deletePublisherController,
  getPublisherController,
  listPublishersController,
  restorePublisherController,
  updatePublisherController,
} from './publishers.controller';
import {
  createPublisherSchema,
  listPublishersQuerySchema,
  publisherIdParamSchema,
  updatePublisherSchema,
} from './publishers.schema';

const router = Router();

router.use(authenticate);

router.get('/', validate(listPublishersQuerySchema, 'query'), listPublishersController);
router.get('/:id', validate(publisherIdParamSchema, 'params'), getPublisherController);
router.post('/', validate(createPublisherSchema, 'body'), createPublisherController);
router.put(
  '/:id',
  validate(publisherIdParamSchema, 'params'),
  validate(updatePublisherSchema, 'body'),
  updatePublisherController
);
router.delete('/:id', validate(publisherIdParamSchema, 'params'), deletePublisherController);
router.patch(
  '/:id/restore',
  validate(publisherIdParamSchema, 'params'),
  restorePublisherController
);

export default router;
