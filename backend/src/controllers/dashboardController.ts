import { Response } from 'express';
import { Employee } from '../models/Employee';
import { Department } from '../models/Department';
import { ActivityLog } from '../models/ActivityLog';
import { ApiResponse } from '../utils/ApiResponse';
import { asyncHandler } from '../utils/asyncHandler';
import { AuthenticatedRequest } from '../middleware/auth';
import { EMPLOYEE_STATUS } from '../config/constants';

export const getDashboardStats = asyncHandler(async (_req: AuthenticatedRequest, res: Response) => {
  const baseFilter = { isDeleted: false };

  const [totalEmployees, activeEmployees, inactiveEmployees, departmentCount] = await Promise.all([
    Employee.countDocuments(baseFilter),
    Employee.countDocuments({ ...baseFilter, status: EMPLOYEE_STATUS.ACTIVE }),
    Employee.countDocuments({ ...baseFilter, status: EMPLOYEE_STATUS.INACTIVE }),
    Department.countDocuments(),
  ]);

  const byDepartment = await Employee.aggregate([
    { $match: baseFilter },
    { $group: { _id: '$department', count: { $sum: 1 } } },
    {
      $lookup: {
        from: 'departments',
        localField: '_id',
        foreignField: '_id',
        as: 'department',
      },
    },
    { $unwind: { path: '$department', preserveNullAndEmptyArrays: true } },
    { $project: { _id: 0, department: { $ifNull: ['$department.name', 'Unassigned'] }, count: 1 } },
  ]);

  const byRole = await Employee.aggregate([
    { $match: baseFilter },
    { $group: { _id: '$role', count: { $sum: 1 } } },
    { $project: { _id: 0, role: '$_id', count: 1 } },
  ]);

  const activeVsInactive = [
    { status: 'Active', count: activeEmployees },
    { status: 'Inactive', count: inactiveEmployees },
  ];

  const monthlyJoiningTrend = await Employee.aggregate([
    { $match: baseFilter },
    {
      $group: {
        _id: { year: { $year: '$joiningDate' }, month: { $month: '$joiningDate' } },
        count: { $sum: 1 },
      },
    },
    { $sort: { '_id.year': 1, '_id.month': 1 } },
    { $limit: 12 },
    {
      $project: {
        _id: 0,
        month: {
          $concat: [{ $toString: '$_id.year' }, '-', { $toString: '$_id.month' }],
        },
        count: 1,
      },
    },
  ]);

  const recentEmployees = await Employee.find(baseFilter)
    .sort({ createdAt: -1 })
    .limit(5)
    .populate('department', 'name')
    .select('firstName lastName employeeId designation department profileImage createdAt');

  const recentActivity = await ActivityLog.find()
    .sort({ createdAt: -1 })
    .limit(10)
    .populate('actor', 'email role');

  res.status(200).json(
    new ApiResponse('Dashboard data fetched', {
      cards: { totalEmployees, activeEmployees, inactiveEmployees, departmentCount },
      charts: { byDepartment, byRole, activeVsInactive, monthlyJoiningTrend },
      recentEmployees,
      recentActivity,
    })
  );
});
