import mongoose from 'mongoose';
import { Employee } from '../models/Employee';
import { ApiError } from '../utils/ApiError';

/**
 * Generates a sequential, human-friendly employee ID like EMP0001.
 */
export const generateEmployeeId = async (): Promise<string> => {
  const lastEmployee = await Employee.findOne({}, {}, { sort: { createdAt: -1 } });
  let nextNumber = 1;

  if (lastEmployee?.employeeId) {
    const match = lastEmployee.employeeId.match(/(\d+)$/);
    if (match) {
      nextNumber = parseInt(match[1], 10) + 1;
    }
  }

  const padded = String(nextNumber).padStart(4, '0');
  const candidate = `EMP${padded}`;

  // Guard against race conditions / gaps
  const exists = await Employee.findOne({ employeeId: candidate });
  if (exists) {
    const count = await Employee.countDocuments();
    return `EMP${String(count + 1).padStart(4, '0')}-${Date.now().toString().slice(-4)}`;
  }

  return candidate;
};

/**
 * Walks up the reporting chain starting at `managerId` and throws if `employeeId`
 * is found anywhere in that chain — which would create a circular reporting loop.
 * Also rejects a manager reporting to themselves.
 */
export const assertNoCircularReporting = async (
  employeeId: string,
  managerId: string
): Promise<void> => {
  if (employeeId === managerId) {
    throw ApiError.badRequest('An employee cannot report to themselves');
  }

  let currentId: mongoose.Types.ObjectId | null | undefined = new mongoose.Types.ObjectId(
    managerId
  );
  const visited = new Set<string>();

  while (currentId) {
    const idStr = currentId.toString();

    if (idStr === employeeId) {
      throw ApiError.badRequest(
        'This assignment would create a circular reporting structure, which is not allowed'
      );
    }

    if (visited.has(idStr)) break; // safety net against pre-existing corrupt data
    visited.add(idStr);

    const manager: { reportingManager?: mongoose.Types.ObjectId | null } | null =
      await Employee.findById(currentId).select('reportingManager').lean();

    currentId = manager?.reportingManager ?? null;
  }
};
