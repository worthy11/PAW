import { Router } from 'express';
import * as ctrl from '../controllers/userController';
import { authenticate, requireRole } from '../middleware/auth';

const router = Router();

router.get('/', authenticate, requireRole('admin'), ctrl.getAll);
router.post('/:id/ban', authenticate, requireRole('admin'), ctrl.ban);
router.post('/:id/unban', authenticate, requireRole('admin'), ctrl.unban);
router.delete('/:id', authenticate, requireRole('admin'), ctrl.remove);
router.get('/settings/persistence', authenticate, requireRole('admin'), ctrl.getPersistence);
router.post('/settings/persistence', authenticate, requireRole('admin'), ctrl.setPersistence);

export default router;
