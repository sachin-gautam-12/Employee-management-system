import { Response, NextFunction } from 'express';
import { ApiError } from '../utils/ApiError';
import { Role } from '../config/constants';
import { AuthenticatedRequest } from './auth';

export const authorize = (...allowedRoles: Role[]) => {
  return (req: AuthenticatedRequest, _res: Response, next: NextFunction): void => {
    if (!req.user) {
      return next(ApiError.unauthorized());
    }
    if (!allowedRoles.includes(req.user.role)) {
      return next(ApiError.forbidden('You do not have permission to perform this action'));
    }
    next();
  };
};
