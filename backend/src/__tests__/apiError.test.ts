import { ApiError } from '../utils/ApiError';

describe('ApiError', () => {
  it('creates a bad request error with status 400', () => {
    const err = ApiError.badRequest('Invalid input');
    expect(err.statusCode).toBe(400);
    expect(err.message).toBe('Invalid input');
    expect(err.isOperational).toBe(true);
  });

  it('creates an unauthorized error with default message', () => {
    const err = ApiError.unauthorized();
    expect(err.statusCode).toBe(401);
    expect(err.message).toBe('Unauthorized');
  });

  it('creates a forbidden error with status 403', () => {
    const err = ApiError.forbidden('No access');
    expect(err.statusCode).toBe(403);
  });

  it('creates a not found error with status 404', () => {
    const err = ApiError.notFound();
    expect(err.statusCode).toBe(404);
  });

  it('creates a conflict error with status 409', () => {
    const err = ApiError.conflict('Duplicate');
    expect(err.statusCode).toBe(409);
  });

  it('attaches structured validation errors', () => {
    const details = [{ field: 'email', message: 'Invalid email' }];
    const err = ApiError.badRequest('Validation failed', details);
    expect(err.errors).toEqual(details);
  });
});
