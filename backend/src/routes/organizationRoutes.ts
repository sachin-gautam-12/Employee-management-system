import { Router } from 'express';
import { getOrganizationTree } from '../controllers/organizationController';
import { authenticate } from '../middleware/auth';

const router = Router();

router.use(authenticate);
router.get('/tree', getOrganizationTree);

export default router;
