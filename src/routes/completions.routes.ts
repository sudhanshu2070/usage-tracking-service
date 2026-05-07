import { Router } from 'express';
import { CompletionsController } from '../controllers/completions.controller';
import { authMiddleware } from '../middlewares/auth.middleware';

const router = Router({ mergeParams: true });

router.post('/', authMiddleware, CompletionsController.generate);

export default router;
