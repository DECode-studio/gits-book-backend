import { Router } from 'express';
import authRoutes from '../modules/auth/auth.routes';
import authorsRoutes from '../modules/authors/authors.routes';
import booksRoutes from '../modules/books/books.routes';
import statsRoutes from '../modules/dashboard/stats.routes';
import publishersRoutes from '../modules/publishers/publishers.routes';
import uploadsRoutes from '../modules/uploads/uploads.routes';

const router = Router();

router.use('/auth', authRoutes);
router.use('/stats', statsRoutes);
router.use('/uploads', uploadsRoutes);
router.use('/authors', authorsRoutes);
router.use('/publishers', publishersRoutes);
router.use('/books', booksRoutes);

export default router;
