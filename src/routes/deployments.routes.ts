import { Router } from 'express';
import { DeploymentsController } from '../controllers/deployments.controller';

const router = Router();

router.post('/', DeploymentsController.create);
router.get('/:id', DeploymentsController.get);
router.delete('/:id', DeploymentsController.terminate);

export default router;
