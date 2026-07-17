import { Response } from 'express';
import { Department } from '../models/Department';
import { ApiError } from '../utils/ApiError';
import { ApiResponse } from '../utils/ApiResponse';
import { asyncHandler } from '../utils/asyncHandler';
import { AuthenticatedRequest } from '../middleware/auth';

export const listDepartments = asyncHandler(async (_req: AuthenticatedRequest, res: Response) => {
  const departments = await Department.find().sort({ name: 1 });
  res.status(200).json(new ApiResponse('Departments fetched', departments));
});

export const createDepartment = asyncHandler(async (req: AuthenticatedRequest, res: Response) => {
  const { name, code, description } = req.body;
  if (!name || !code) throw ApiError.badRequest('Name and code are required');

  const existing = await Department.findOne({ $or: [{ name }, { code: code.toUpperCase() }] });
  if (existing) throw ApiError.conflict('A department with this name or code already exists');

  const department = await Department.create({ name, code, description });
  res.status(201).json(new ApiResponse('Department created', department));
});

export const updateDepartment = asyncHandler(async (req: AuthenticatedRequest, res: Response) => {
  const department = await Department.findById(req.params.id);
  if (!department) throw ApiError.notFound('Department not found');

  Object.assign(department, req.body);
  await department.save();

  res.status(200).json(new ApiResponse('Department updated', department));
});

export const deleteDepartment = asyncHandler(async (req: AuthenticatedRequest, res: Response) => {
  const department = await Department.findById(req.params.id);
  if (!department) throw ApiError.notFound('Department not found');

  await department.deleteOne();
  res.status(200).json(new ApiResponse('Department deleted'));
});
