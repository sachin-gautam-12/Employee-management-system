import { Router } from 'express';
import authRoutes from './authRoutes';
import employeeRoutes from './employeeRoutes';
import organizationRoutes from './organizationRoutes';
import dashboardRoutes from './dashboardRoutes';
import departmentRoutes from './departmentRoutes';

const router = Router();

router.use('/auth', authRoutes);
router.use('/employees', employeeRoutes);
router.use('/organization', organizationRoutes);
router.use('/dashboard', dashboardRoutes);
router.use('/departments', departmentRoutes);

export default router;
