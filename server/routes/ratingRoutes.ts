import { Router } from 'express';
import * as ctrl from '../controllers/ratingController';
import { authenticate, requireRole } from '../middleware/auth';

const router = Router();

router.get('/doctor/:doctorId', ctrl.getByDoctor);
router.post('/', authenticate, requireRole('patient'), ctrl.create);
router.post('/:id/respond', authenticate, requireRole('doctor'), ctrl.respond);
router.delete('/:id', authenticate, requireRole('admin'), ctrl.remove);

export default router;
