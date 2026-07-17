import { Router } from 'express';
import {
  listEmployees,
  getEmployeeById,
  createEmployee,
  updateEmployee,
  deleteEmployee,
  restoreEmployee,
  updateManager,
  updateStatus,
} from '../controllers/employeeController';
import {
  createEmployeeValidator,
  updateEmployeeValidator,
  updateManagerValidator,
  updateStatusValidator,
  listEmployeesValidator,
} from '../validators/employeeValidator';
import { validate } from '../middleware/validate';
import { authenticate } from '../middleware/auth';
import { authorize } from '../middleware/role';
import { upload } from '../middleware/upload';
import { ROLES } from '../config/constants';
import { getReportees } from '../controllers/organizationController';

const router = Router();

router.use(authenticate);

/**
 * @openapi
 * /employees:
 *   get:
 *     summary: List employees with search, filters, sorting and pagination
 *     tags: [Employees]
 *     security: [{ bearerAuth: [] }]
 *     parameters:
 *       - in: query
 *         name: page
 *         schema: { type: integer }
 *       - in: query
 *         name: limit
 *         schema: { type: integer }
 *       - in: query
 *         name: search
 *         schema: { type: string }
 *       - in: query
 *         name: department
 *         schema: { type: string }
 *       - in: query
 *         name: status
 *         schema: { type: string, enum: [active, inactive] }
 *       - in: query
 *         name: role
 *         schema: { type: string, enum: [super_admin, hr_manager, employee] }
 *       - in: query
 *         name: sortBy
 *         schema: { type: string, enum: [firstName, joiningDate, salary, department] }
 *       - in: query
 *         name: sortOrder
 *         schema: { type: string, enum: [asc, desc] }
 *     responses:
 *       200: { description: Paginated employee list }
 *   post:
 *     summary: Create a new employee (Super Admin, HR Manager)
 *     tags: [Employees]
 *     security: [{ bearerAuth: [] }]
 *     requestBody:
 *       required: true
 *       content:
 *         multipart/form-data:
 *           schema: { type: object }
 *     responses:
 *       201: { description: Employee created }
 *       403: { description: Insufficient permissions }
 */
router.get('/', listEmployeesValidator, validate, listEmployees);

/**
 * @openapi
 * /employees/{id}:
 *   get:
 *     summary: Get a single employee by id
 *     tags: [Employees]
 *     security: [{ bearerAuth: [] }]
 *     parameters:
 *       - in: path
 *         name: id
 *         required: true
 *         schema: { type: string }
 *     responses:
 *       200: { description: Employee found }
 *       404: { description: Employee not found }
 *   put:
 *     summary: Update an employee (role-based field restrictions apply)
 *     tags: [Employees]
 *     security: [{ bearerAuth: [] }]
 *     responses:
 *       200: { description: Employee updated }
 *   delete:
 *     summary: Soft-delete an employee (Super Admin only)
 *     tags: [Employees]
 *     security: [{ bearerAuth: [] }]
 *     responses:
 *       200: { description: Employee deleted }
 */
router.get('/:id', getEmployeeById);

router.post(
  '/',
  authorize(ROLES.SUPER_ADMIN, ROLES.HR_MANAGER),
  upload.single('profileImage'),
  createEmployeeValidator,
  validate,
  createEmployee
);

// Any authenticated user may hit PUT (self-edit is enforced inside the controller
// for the EMPLOYEE role); Super Admin and HR Manager may edit others.
router.put(
  '/:id',
  upload.single('profileImage'),
  updateEmployeeValidator,
  validate,
  updateEmployee
);

router.delete('/:id', authorize(ROLES.SUPER_ADMIN), deleteEmployee);
router.patch('/:id/restore', authorize(ROLES.SUPER_ADMIN), restoreEmployee);

router.patch(
  '/:id/manager',
  authorize(ROLES.SUPER_ADMIN, ROLES.HR_MANAGER),
  updateManagerValidator,
  validate,
  updateManager
);

router.patch(
  '/:id/status',
  authorize(ROLES.SUPER_ADMIN, ROLES.HR_MANAGER),
  updateStatusValidator,
  validate,
  updateStatus
);

router.get('/:id/reportees', getReportees);

export default router;
