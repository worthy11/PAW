import { Router } from 'express';
import * as ctrl from '../controllers/doctorController';
import { authenticate, requireRole, optionalAuth } from '../middleware/auth';

const router = Router();

router.get('/', optionalAuth, ctrl.getAll);
router.get('/:id', optionalAuth, ctrl.getById);
router.post('/', authenticate, requireRole('admin'), ctrl.create);
router.put('/:id', authenticate, requireRole('admin'), ctrl.update);
router.delete('/:id', authenticate, requireRole('admin'), ctrl.remove);

router.post('/:id/availability', authenticate, requireRole('doctor', 'admin'), ctrl.addAvailability);
router.put('/:id/availability/:availabilityId', authenticate, requireRole('doctor', 'admin'), ctrl.updateAvailability);
router.delete('/:id/availability/:availabilityId', authenticate, requireRole('doctor', 'admin'), ctrl.deleteAvailability);

router.post('/:id/absence', authenticate, requireRole('doctor', 'admin'), ctrl.addAbsence);
router.put('/:id/absence/:absenceId', authenticate, requireRole('doctor', 'admin'), ctrl.updateAbsence);
router.delete('/:id/absence/:absenceId', authenticate, requireRole('doctor', 'admin'), ctrl.deleteAbsence);

export default router;
