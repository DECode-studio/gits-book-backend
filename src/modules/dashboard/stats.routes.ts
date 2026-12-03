import { NextFunction, Request, Response, Router } from 'express';
import { prisma } from '../../config/prisma';
import { authenticate } from '../../middlewares/auth.middleware';
import { sendSuccess } from '../../utils/response';

const router = Router();

router.use(authenticate);

router.get('/', async (_req: Request, res: Response, next: NextFunction) => {
  try {
    const [totalBooks, totalAuthors, totalPublishers, recentBooks] = await Promise.all([
      prisma.book.count({ where: { deletedAt: null } }),
      prisma.author.count({ where: { deletedAt: null } }),
      prisma.publisher.count({ where: { deletedAt: null } }),
      prisma.book.findMany({
        where: {
          deletedAt: null,
          author: { deletedAt: null },
          publisher: { deletedAt: null },
        },
        take: 5,
        orderBy: { createdAt: 'desc' },
        include: {
          author: { select: { id: true, name: true } },
          publisher: { select: { id: true, name: true } },
        },
      }),
    ]);

    sendSuccess(res, {
      message: 'Catalog statistics retrieved successfully',
      data: {
        totalBooks,
        totalAuthors,
        totalPublishers,
        recentBooks,
      },
    });
  } catch (error) {
    next(error);
  }
});

export default router;
