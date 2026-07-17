import { Response } from 'express';
import { Employee } from '../models/Employee';
import { User } from '../models/User';
import { ActivityLog } from '../models/ActivityLog';
import { ApiError } from '../utils/ApiError';
import { ApiResponse } from '../utils/ApiResponse';
import { asyncHandler } from '../utils/asyncHandler';
import { AuthenticatedRequest } from '../middleware/auth';
import { ROLES } from '../config/constants';
import { generateEmployeeId, assertNoCircularReporting } from '../services/employeeService';

const EMPLOYEE_SELF_EDITABLE_FIELDS = ['phone', 'profileImage', 'address', 'emergencyContact'];

const logActivity = async (
  actorId: string,
  action: string,
  targetType: string,
  targetId: string,
  message: string
) => {
  await ActivityLog.create({ actor: actorId, action, targetType, targetId, message });
};

export const listEmployees = asyncHandler(async (req: AuthenticatedRequest, res: Response) => {
  const page = parseInt((req.query.page as string) || '1', 10);
  const limit = parseInt((req.query.limit as string) || '10', 10);
  const { search, department, role, status, manager, sortBy, sortOrder, joiningDate } = req.query;

  const filter: Record<string, unknown> = { isDeleted: false };

  if (search) {
    filter.$or = [
      { firstName: { $regex: search, $options: 'i' } },
      { lastName: { $regex: search, $options: 'i' } },
      { email: { $regex: search, $options: 'i' } },
      { employeeId: { $regex: search, $options: 'i' } },
    ];
  }
  if (department) filter.department = department;
  if (role) filter.role = role;
  if (status) filter.status = status;
  if (manager) filter.reportingManager = manager;
  if (joiningDate) {
    const date = new Date(joiningDate as string);
    const nextDay = new Date(date);
    nextDay.setDate(nextDay.getDate() + 1);
    filter.joiningDate = { $gte: date, $lt: nextDay };
  }

  const sortField = ['firstName', 'joiningDate', 'salary', 'department'].includes(
    sortBy as string
  )
    ? (sortBy as string)
    : 'createdAt';
  const sortDir = sortOrder === 'asc' ? 1 : -1;

  const [employees, total] = await Promise.all([
    Employee.find(filter)
      .populate('department', 'name code')
      .populate('reportingManager', 'firstName lastName employeeId')
      .sort({ [sortField]: sortDir })
      .skip((page - 1) * limit)
      .limit(limit),
    Employee.countDocuments(filter),
  ]);

  res.status(200).json(
    new ApiResponse('Employees fetched', employees, {
      page,
      limit,
      total,
      totalPages: Math.ceil(total / limit),
    })
  );
});

export const getEmployeeById = asyncHandler(async (req: AuthenticatedRequest, res: Response) => {
  const employee = await Employee.findOne({ _id: req.params.id, isDeleted: false })
    .populate('department', 'name code')
    .populate('reportingManager', 'firstName lastName employeeId designation');

  if (!employee) throw ApiError.notFound('Employee not found');

  if (
    req.user!.role === ROLES.EMPLOYEE &&
    req.user!.employeeId !== employee.id
  ) {
    throw ApiError.forbidden('You can only view your own profile');
  }

  res.status(200).json(new ApiResponse('Employee fetched', employee));
});

export const createEmployee = asyncHandler(async (req: AuthenticatedRequest, res: Response) => {
  const {
    firstName,
    lastName,
    email,
    phone,
    department,
    designation,
    salary,
    joiningDate,
    role,
    reportingManager,
    address,
    emergencyContact,
    password,
  } = req.body;

  if (role === ROLES.SUPER_ADMIN && req.user!.role !== ROLES.SUPER_ADMIN) {
    throw ApiError.forbidden('Only a Super Admin can assign the Super Admin role');
  }

  const existingEmail = await Employee.findOne({ email });
  if (existingEmail) throw ApiError.conflict('An employee with this email already exists');

  const employeeId = await generateEmployeeId();

  if (reportingManager) {
    const manager = await Employee.findById(reportingManager);
    if (!manager || manager.isDeleted) throw ApiError.badRequest('Reporting manager not found');
  }

  const employee = await Employee.create({
    employeeId,
    firstName,
    lastName,
    email,
    phone,
    department,
    designation,
    salary,
    joiningDate,
    role: role || ROLES.EMPLOYEE,
    reportingManager: reportingManager || null,
    address,
    emergencyContact,
    profileImage: req.file ? `/uploads/${req.file.filename}` : '',
  });

  await User.create({
    email,
    password,
    role: role || ROLES.EMPLOYEE,
    employee: employee._id,
  });

  await logActivity(
    req.user!.userId,
    'create',
    'Employee',
    employee.id,
    `Created employee ${employee.firstName} ${employee.lastName} (${employee.employeeId})`
  );

  res.status(201).json(new ApiResponse('Employee created successfully', employee));
});

export const updateEmployee = asyncHandler(async (req: AuthenticatedRequest, res: Response) => {
  const employee = await Employee.findOne({ _id: req.params.id, isDeleted: false });
  if (!employee) throw ApiError.notFound('Employee not found');

  const isSelf = req.user!.employeeId === employee.id;
  const isEmployeeRole = req.user!.role === ROLES.EMPLOYEE;
  const isHr = req.user!.role === ROLES.HR_MANAGER;

  if (isEmployeeRole && !isSelf) {
    throw ApiError.forbidden('You can only edit your own profile');
  }

  if (isHr && employee.role === ROLES.SUPER_ADMIN) {
    throw ApiError.forbidden('HR Managers cannot modify a Super Admin');
  }

  let updates = req.body;

  // Employees may only touch a limited allow-list of fields on their own record
  if (isEmployeeRole) {
    updates = Object.fromEntries(
      Object.entries(req.body).filter(([key]) => EMPLOYEE_SELF_EDITABLE_FIELDS.includes(key))
    );
  }

  // HR Managers may never grant Super Admin
  if (isHr && updates.role === ROLES.SUPER_ADMIN) {
    throw ApiError.forbidden('HR Managers cannot assign the Super Admin role');
  }

  if (req.file) {
    updates.profileImage = `/uploads/${req.file.filename}`;
  }

  Object.assign(employee, updates);
  await employee.save();

  if (updates.email || updates.role) {
    await User.updateOne(
      { employee: employee._id },
      { ...(updates.email ? { email: updates.email } : {}), ...(updates.role ? { role: updates.role } : {}) }
    );
  }

  await logActivity(
    req.user!.userId,
    'update',
    'Employee',
    employee.id,
    `Updated employee ${employee.firstName} ${employee.lastName} (${employee.employeeId})`
  );

  res.status(200).json(new ApiResponse('Employee updated successfully', employee));
});

export const deleteEmployee = asyncHandler(async (req: AuthenticatedRequest, res: Response) => {
  const employee = await Employee.findOne({ _id: req.params.id, isDeleted: false });
  if (!employee) throw ApiError.notFound('Employee not found');

  employee.isDeleted = true;
  employee.deletedAt = new Date();
  await employee.save();

  await User.updateOne({ employee: employee._id }, { isActive: false });

  await logActivity(
    req.user!.userId,
    'delete',
    'Employee',
    employee.id,
    `Soft-deleted employee ${employee.firstName} ${employee.lastName} (${employee.employeeId})`
  );

  res.status(200).json(new ApiResponse('Employee deleted successfully'));
});

export const restoreEmployee = asyncHandler(async (req: AuthenticatedRequest, res: Response) => {
  const employee = await Employee.findOne({ _id: req.params.id, isDeleted: true });
  if (!employee) throw ApiError.notFound('Deleted employee not found');

  employee.isDeleted = false;
  employee.deletedAt = null;
  await employee.save();

  await User.updateOne({ employee: employee._id }, { isActive: true });

  await logActivity(
    req.user!.userId,
    'restore',
    'Employee',
    employee.id,
    `Restored employee ${employee.firstName} ${employee.lastName} (${employee.employeeId})`
  );

  res.status(200).json(new ApiResponse('Employee restored successfully', employee));
});

export const updateManager = asyncHandler(async (req: AuthenticatedRequest, res: Response) => {
  const { managerId } = req.body;
  const employee = await Employee.findOne({ _id: req.params.id, isDeleted: false });
  if (!employee) throw ApiError.notFound('Employee not found');

  const manager = await Employee.findOne({ _id: managerId, isDeleted: false });
  if (!manager) throw ApiError.notFound('Manager not found');

  await assertNoCircularReporting(employee.id, managerId);

  employee.reportingManager = manager._id;
  await employee.save();

  await logActivity(
    req.user!.userId,
    'update_manager',
    'Employee',
    employee.id,
    `Changed reporting manager for ${employee.firstName} ${employee.lastName} to ${manager.firstName} ${manager.lastName}`
  );

  res.status(200).json(new ApiResponse('Reporting manager updated', employee));
});

export const updateStatus = asyncHandler(async (req: AuthenticatedRequest, res: Response) => {
  const { status } = req.body;
  const employee = await Employee.findOne({ _id: req.params.id, isDeleted: false });
  if (!employee) throw ApiError.notFound('Employee not found');

  employee.status = status;
  await employee.save();

  await logActivity(
    req.user!.userId,
    'update_status',
    'Employee',
    employee.id,
    `Set status of ${employee.firstName} ${employee.lastName} to ${status}`
  );

  res.status(200).json(new ApiResponse('Employee status updated', employee));
});
