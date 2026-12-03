import { NextFunction, Request, Response, Router } from 'express';
import { authenticate } from '../../middlewares/auth.middleware';
import { uploadCover } from '../../middlewares/upload.middleware';
import { AppError } from '../../utils/appError';
import { sendSuccess } from '../../utils/response';

const router = Router();

router.use(authenticate);

router.post(
  '/cover',
  uploadCover.single('file'),
  (req: Request, res: Response, next: NextFunction) => {
    try {
      if (!req.file) {
        throw new AppError('Cover image file is required', 400, 'FILE_REQUIRED', [
          { field: 'file', message: 'Please attach an image file under field "file"' },
        ]);
      }

      sendSuccess(res, {
        statusCode: 201,
        message: 'Cover image uploaded successfully',
        data: {
          url: `/uploads/covers/${req.file.filename}`,
          filename: req.file.filename,
          mimeType: req.file.mimetype,
          size: req.file.size,
        },
      });
    } catch (error) {
      next(error);
    }
  }
);

export default router;
