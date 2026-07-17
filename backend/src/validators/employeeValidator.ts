import { body, param, query } from 'express-validator';

const PASSWORD_REGEX = /^(?=.*[a-z])(?=.*[A-Z])(?=.*\d)(?=.*[@$!%*?&#^()_\-+=]).{8,}$/;

export const createEmployeeValidator = [
  body('firstName').trim().notEmpty().withMessage('First name is required'),
  body('lastName').trim().notEmpty().withMessage('Last name is required'),
  body('email').isEmail().withMessage('A valid email is required').normalizeEmail(),
  body('phone')
    .matches(/^[+]?[\d\s-()]{7,20}$/)
    .withMessage('A valid phone number is required'),
  body('department').isMongoId().withMessage('A valid department is required'),
  body('designation').trim().notEmpty().withMessage('Designation is required'),
  body('salary').isFloat({ min: 0 }).withMessage('Salary must be a positive number'),
  body('joiningDate').isISO8601().toDate().withMessage('A valid joining date is required'),
  body('role').optional().isIn(['super_admin', 'hr_manager', 'employee']),
  body('reportingManager').optional({ nullable: true }).isMongoId(),
  body('password')
    .matches(PASSWORD_REGEX)
    .withMessage(
      'Password must be 8+ characters and include upper, lower, number and special character'
    ),
];

export const updateEmployeeValidator = [
  param('id').isMongoId().withMessage('Invalid employee id'),
  body('firstName').optional().trim().notEmpty(),
  body('lastName').optional().trim().notEmpty(),
  body('email').optional().isEmail().normalizeEmail(),
  body('phone')
    .optional()
    .matches(/^[+]?[\d\s-()]{7,20}$/),
  body('department').optional().isMongoId(),
  body('designation').optional().trim().notEmpty(),
  body('salary').optional().isFloat({ min: 0 }),
  body('joiningDate').optional().isISO8601().toDate(),
  body('role').optional().isIn(['super_admin', 'hr_manager', 'employee']),
];

export const updateManagerValidator = [
  param('id').isMongoId().withMessage('Invalid employee id'),
  body('managerId').isMongoId().withMessage('A valid manager id is required'),
];

export const updateStatusValidator = [
  param('id').isMongoId().withMessage('Invalid employee id'),
  body('status').isIn(['active', 'inactive']).withMessage('Status must be active or inactive'),
];

export const listEmployeesValidator = [
  query('page').optional().isInt({ min: 1 }),
  query('limit').optional().isInt({ min: 1, max: 100 }),
];
