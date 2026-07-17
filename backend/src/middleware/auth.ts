import { Request, Response, NextFunction } from 'express';
import { ApiError } from '../utils/ApiError';
import { verifyAccessToken } from '../utils/jwt';
import { Role } from '../config/constants';

export interface AuthenticatedRequest extends Request {
  user?: {
    userId: string;
    role: Role;
    employeeId?: string;
  };
}

export const authenticate = (
  req: AuthenticatedRequest,
  _res: Response,
  next: NextFunction
): void => {
  try {
    const bearer = req.headers.authorization;
    const tokenFromHeader = bearer?.startsWith('Bearer ') ? bearer.split(' ')[1] : undefined;
    const tokenFromCookie = req.cookies?.accessToken;
    const token = tokenFromHeader || tokenFromCookie;

    if (!token) {
      throw ApiError.unauthorized('Authentication token missing');
    }

    const decoded = verifyAccessToken(token);
    req.user = decoded;
    next();
  } catch (err) {
    next(ApiError.unauthorized('Invalid or expired session. Please log in again.'));
  }
};
