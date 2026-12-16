import { Router } from 'express';
import { donorClaims, myClaims, reserve, verify } from '../controllers/claimController.js';
import { authenticate, authorize } from '../middleware/auth.js';
const router = Router();
router.post('/', authenticate, authorize('claimer'), reserve);
router.get('/my-claims', authenticate, authorize('claimer'), myClaims);
router.get('/donor-claims', authenticate, authorize('donor'), donorClaims);
router.post('/verify', authenticate, authorize('donor'), verify);
export default router;
