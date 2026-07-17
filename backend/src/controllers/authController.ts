import { Response } from 'express';
import { User } from '../models/User';
import { RefreshToken } from '../models/RefreshToken';
import { ApiError } from '../utils/ApiError';
import { ApiResponse } from '../utils/ApiResponse';
import { asyncHandler } from '../utils/asyncHandler';
import { signAccessToken, signRefreshToken, verifyRefreshToken } from '../utils/jwt';
import { AuthenticatedRequest } from '../middleware/auth';
import { env } from '../config/constants';

const REFRESH_COOKIE = 'refreshToken';
const ACCESS_COOKIE = 'accessToken';

const cookieOptions = {
  httpOnly: true,
  secure: env.nodeEnv === 'production',
  sameSite: 'lax' as const,
};

const msFromExpiry = (expiry: string): number => {
  const match = expiry.match(/^(\d+)([smhd])$/);
  if (!match) return 15 * 60 * 1000;
  const value = parseInt(match[1], 10);
  const unit = match[2];
  const multipliers: Record<string, number> = { s: 1000, m: 60000, h: 3600000, d: 86400000 };
  return value * multipliers[unit];
};

export const login = asyncHandler(async (req: AuthenticatedRequest, res: Response) => {
  const { email, password } = req.body;

  const user = await User.findOne({ email }).select('+password').populate('employee');
  if (!user || !user.isActive) {
    throw ApiError.unauthorized('Invalid email or password');
  }

  const isMatch = await user.comparePassword(password);
  if (!isMatch) {
    throw ApiError.unauthorized('Invalid email or password');
  }

  const accessToken = signAccessToken({
    userId: user.id,
    role: user.role,
    employeeId: user.employee?.toString(),
  });
  const refreshToken = signRefreshToken({ userId: user.id });

  await RefreshToken.create({
    user: user._id,
    token: refreshToken,
    expiresAt: new Date(Date.now() + msFromExpiry(env.jwtRefreshExpiresIn)),
  });

  user.lastLogin = new Date();
  await user.save();

  res
    .cookie(ACCESS_COOKIE, accessToken, {
      ...cookieOptions,
      maxAge: msFromExpiry(env.jwtAccessExpiresIn),
    })
    .cookie(REFRESH_COOKIE, refreshToken, {
      ...cookieOptions,
      maxAge: msFromExpiry(env.jwtRefreshExpiresIn),
    })
    .status(200)
    .json(
      new ApiResponse('Login successful', {
        accessToken,
        user: {
          id: user.id,
          email: user.email,
          role: user.role,
          employee: user.employee,
        },
      })
    );
});

export const refresh = asyncHandler(async (req: AuthenticatedRequest, res: Response) => {
  const token = req.cookies?.[REFRESH_COOKIE] || req.body.refreshToken;
  if (!token) throw ApiError.unauthorized('Refresh token missing');

  let payload;
  try {
    payload = verifyRefreshToken(token);
  } catch {
    throw ApiError.unauthorized('Invalid or expired refresh token');
  }

  const stored = await RefreshToken.findOne({ token, revoked: false });
  if (!stored || stored.expiresAt < new Date()) {
    throw ApiError.unauthorized('Refresh token is no longer valid. Please log in again.');
  }

  const user = await User.findById(payload.userId);
  if (!user || !user.isActive) {
    throw ApiError.unauthorized('User not found or inactive');
  }

  const accessToken = signAccessToken({
    userId: user.id,
    role: user.role,
    employeeId: user.employee?.toString(),
  });

  res
    .cookie(ACCESS_COOKIE, accessToken, {
      ...cookieOptions,
      maxAge: msFromExpiry(env.jwtAccessExpiresIn),
    })
    .status(200)
    .json(new ApiResponse('Token refreshed', { accessToken }));
});

export const logout = asyncHandler(async (req: AuthenticatedRequest, res: Response) => {
  const token = req.cookies?.[REFRESH_COOKIE];
  if (token) {
    await RefreshToken.updateOne({ token }, { revoked: true });
  }
  res
    .clearCookie(ACCESS_COOKIE, cookieOptions)
    .clearCookie(REFRESH_COOKIE, cookieOptions)
    .status(200)
    .json(new ApiResponse('Logout successful'));
});

export const getCurrentUser = asyncHandler(async (req: AuthenticatedRequest, res: Response) => {
  const user = await User.findById(req.user!.userId).populate({
    path: 'employee',
    populate: { path: 'department reportingManager', select: 'name code firstName lastName' },
  });
  if (!user) throw ApiError.notFound('User not found');

  res.status(200).json(
    new ApiResponse('Current user fetched', {
      id: user.id,
      email: user.email,
      role: user.role,
      employee: user.employee,
    })
  );
});
