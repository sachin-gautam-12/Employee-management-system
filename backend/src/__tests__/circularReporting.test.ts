import mongoose from 'mongoose';
import { assertNoCircularReporting } from '../services/employeeService';
import { Employee } from '../models/Employee';

jest.mock('../models/Employee', () => ({
  Employee: {
    findById: jest.fn(),
  },
}));

const mockedFindById = Employee.findById as jest.Mock;

const chain = (reportingManager: mongoose.Types.ObjectId | null) => ({
  select: () => ({
    lean: () => Promise.resolve({ reportingManager }),
  }),
});

describe('assertNoCircularReporting', () => {
  const employeeId = new mongoose.Types.ObjectId().toString();
  const managerId = new mongoose.Types.ObjectId().toString();

  afterEach(() => jest.clearAllMocks());

  it('rejects an employee reporting to themselves', async () => {
    await expect(assertNoCircularReporting(employeeId, employeeId)).rejects.toThrow(
      /cannot report to themselves/i
    );
  });

  it('allows a manager with no upstream chain', async () => {
    mockedFindById.mockReturnValueOnce(chain(null));
    await expect(assertNoCircularReporting(employeeId, managerId)).resolves.toBeUndefined();
  });

  it('rejects when the manager chain loops back to the employee', async () => {
    // managerId's manager chain: managerId -> directorId -> employeeId (loop!)
    const directorId = new mongoose.Types.ObjectId();
    const employeeObjectId = new mongoose.Types.ObjectId(employeeId);

    mockedFindById
      .mockReturnValueOnce(chain(directorId)) // manager's manager is director
      .mockReturnValueOnce(chain(employeeObjectId)); // director's manager is the employee itself

    await expect(assertNoCircularReporting(employeeId, managerId)).rejects.toThrow(
      /circular reporting/i
    );
  });

  it('allows a valid multi-level chain with no cycle', async () => {
    const directorId = new mongoose.Types.ObjectId();

    mockedFindById
      .mockReturnValueOnce(chain(directorId))
      .mockReturnValueOnce(chain(null));

    await expect(assertNoCircularReporting(employeeId, managerId)).resolves.toBeUndefined();
  });
});
