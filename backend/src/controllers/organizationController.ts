import { Response } from 'express';
import { ApiResponse } from '../utils/ApiResponse';
import { asyncHandler } from '../utils/asyncHandler';
import { AuthenticatedRequest } from '../middleware/auth';
import { buildOrganizationTree, getDirectReportees, getAllReportees } from '../services/organizationService';

export const getOrganizationTree = asyncHandler(async (_req: AuthenticatedRequest, res: Response) => {
  const tree = await buildOrganizationTree();
  res.status(200).json(new ApiResponse('Organization tree fetched', tree));
});

export const getReportees = asyncHandler(async (req: AuthenticatedRequest, res: Response) => {
  const { id } = req.params;
  const { type } = req.query;

  const reportees =
    type === 'all' ? await getAllReportees(id) : await getDirectReportees(id);

  res.status(200).json(new ApiResponse('Reportees fetched', reportees));
});
