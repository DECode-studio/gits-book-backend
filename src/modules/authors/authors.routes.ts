import { Router } from 'express';
import { authenticate } from '../../middlewares/auth.middleware';
import { validate } from '../../middlewares/validate.middleware';
import {
  createAuthorController,
  deleteAuthorController,
  getAuthorController,
  listAuthorsController,
  restoreAuthorController,
  updateAuthorController,
} from './authors.controller';
import {
  authorIdParamSchema,
  createAuthorSchema,
  listAuthorsQuerySchema,
  updateAuthorSchema,
} from './authors.schema';

const router = Router();

router.use(authenticate);

router.get('/', validate(listAuthorsQuerySchema, 'query'), listAuthorsController);
router.get('/:id', validate(authorIdParamSchema, 'params'), getAuthorController);
router.post('/', validate(createAuthorSchema, 'body'), createAuthorController);
router.put(
  '/:id',
  validate(authorIdParamSchema, 'params'),
  validate(updateAuthorSchema, 'body'),
  updateAuthorController
);
router.delete('/:id', validate(authorIdParamSchema, 'params'), deleteAuthorController);
router.patch(
  '/:id/restore',
  validate(authorIdParamSchema, 'params'),
  restoreAuthorController
);

export default router;
