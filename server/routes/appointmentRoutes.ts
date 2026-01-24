import { Router } from 'express';
import * as ctrl from '../controllers/appointmentController';
import { authenticate, requireRole } from '../middleware/auth';

const router = Router();

router.get('/', authenticate, ctrl.getAll);
router.get('/doctor/:doctorId', authenticate, ctrl.getByDoctorId);
router.get('/my', authenticate, requireRole('patient'), ctrl.getMy);
router.get('/:id', authenticate, ctrl.getById);
router.post('/', authenticate, requireRole('patient'), ctrl.create);
router.put('/:id', authenticate, ctrl.update);
router.delete('/:id', authenticate, ctrl.remove);

export default router;
