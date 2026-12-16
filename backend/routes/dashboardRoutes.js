import { Router } from 'express';
import { claimer, donor, impact } from '../controllers/dashboardController.js';
import { authenticate, authorize } from '../middleware/auth.js';
const router = Router();
router.get('/donor', authenticate, authorize('donor'), donor);
router.get('/claimer', authenticate, authorize('claimer'), claimer);
router.get('/impact', impact);
export default router;
