import { Router } from 'express';
import { authenticate } from '../../middlewares/auth.middleware';
import { validate } from '../../middlewares/validate.middleware';
import {
  loginController,
  logoutController,
  meController,
  registerController,
} from './auth.controller';
import { loginSchema, registerSchema } from './auth.schema';

const router = Router();

router.post('/register', validate(registerSchema, 'body'), registerController);
router.post('/login', validate(loginSchema, 'body'), loginController);
router.post('/logout', authenticate, logoutController);
router.get('/me', authenticate, meController);

export default router;
