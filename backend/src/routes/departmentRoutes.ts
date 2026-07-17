import { Router } from 'express';
import {
  listDepartments,
  createDepartment,
  updateDepartment,
  deleteDepartment,
} from '../controllers/departmentController';
import { authenticate } from '../middleware/auth';
import { authorize } from '../middleware/role';
import { ROLES } from '../config/constants';

const router = Router();

router.use(authenticate);

router.get('/', listDepartments);
router.post('/', authorize(ROLES.SUPER_ADMIN, ROLES.HR_MANAGER), createDepartment);
router.put('/:id', authorize(ROLES.SUPER_ADMIN, ROLES.HR_MANAGER), updateDepartment);
router.delete('/:id', authorize(ROLES.SUPER_ADMIN), deleteDepartment);

export default router;
