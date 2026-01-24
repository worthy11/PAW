import { Router } from 'express';
import * as ctrl from '../controllers/cartController';
import { authenticate, requireRole } from '../middleware/auth';

const router = Router();

router.get('/', authenticate, requireRole('patient'), ctrl.get);
router.post('/', authenticate, requireRole('patient'), ctrl.add);
router.delete('/:id', authenticate, requireRole('patient'), ctrl.remove);
router.delete('/', authenticate, requireRole('patient'), ctrl.clear);

export default router;
