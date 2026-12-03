import { Router } from 'express';
import { authenticate } from '../../middlewares/auth.middleware';
import { validate } from '../../middlewares/validate.middleware';
import {
  createBookController,
  deleteBookController,
  getBookController,
  listBooksController,
  restoreBookController,
  updateBookController,
} from './books.controller';
import {
  bookIdParamSchema,
  createBookSchema,
  listBooksQuerySchema,
  updateBookSchema,
} from './books.schema';

const router = Router();

router.use(authenticate);

router.get('/', validate(listBooksQuerySchema, 'query'), listBooksController);
router.get('/:id', validate(bookIdParamSchema, 'params'), getBookController);
router.post('/', validate(createBookSchema, 'body'), createBookController);
router.put(
  '/:id',
  validate(bookIdParamSchema, 'params'),
  validate(updateBookSchema, 'body'),
  updateBookController
);
router.delete('/:id', validate(bookIdParamSchema, 'params'), deleteBookController);
router.patch('/:id/restore', validate(bookIdParamSchema, 'params'), restoreBookController);

export default router;
