import mongoose from 'mongoose';
import { Employee, IEmployee } from '../models/Employee';

export interface OrgNode {
  _id: string;
  employeeId: string;
  fullName: string;
  designation: string;
  department: unknown;
  profileImage?: string;
  status: string;
  children: OrgNode[];
}

/**
 * Builds a full recursive organization tree starting from root employees
 * (those with no reporting manager). Uses a single query + in-memory grouping
 * to avoid N+1 queries.
 */
export const buildOrganizationTree = async (): Promise<OrgNode[]> => {
  const employees = await Employee.find({ isDeleted: false })
    .populate('department', 'name code')
    .lean();

  const byManager = new Map<string, typeof employees>();
  const roots: typeof employees = [];

  employees.forEach((emp) => {
    const key = emp.reportingManager ? emp.reportingManager.toString() : 'root';
    if (key === 'root') {
      roots.push(emp);
    } else {
      if (!byManager.has(key)) byManager.set(key, []);
      byManager.get(key)!.push(emp);
    }
  });

  const toNode = (emp: (typeof employees)[number]): OrgNode => {
    const children = byManager.get((emp._id as mongoose.Types.ObjectId).toString()) || [];
    return {
      _id: (emp._id as mongoose.Types.ObjectId).toString(),
      employeeId: emp.employeeId,
      fullName: `${emp.firstName} ${emp.lastName}`,
      designation: emp.designation,
      department: emp.department,
      profileImage: emp.profileImage,
      status: emp.status,
      children: children.map(toNode),
    };
  };

  return roots.map(toNode);
};

/** Direct reports only (one level down). */
export const getDirectReportees = async (employeeId: string): Promise<IEmployee[]> => {
  return Employee.find({ reportingManager: employeeId, isDeleted: false }).populate(
    'department',
    'name code'
  );
};

/** All reportees at any depth beneath this employee (direct + indirect). */
export const getAllReportees = async (employeeId: string): Promise<IEmployee[]> => {
  const all = await Employee.find({ isDeleted: false }).select(
    'firstName lastName email employeeId reportingManager designation department profileImage status'
  );

  const byManager = new Map<string, IEmployee[]>();
  all.forEach((emp) => {
    if (!emp.reportingManager) return;
    const key = emp.reportingManager.toString();
    if (!byManager.has(key)) byManager.set(key, []);
    byManager.get(key)!.push(emp);
  });

  const result: IEmployee[] = [];
  const queue: string[] = [employeeId];

  while (queue.length) {
    const currentId = queue.shift()!;
    const directs = byManager.get(currentId) || [];
    directs.forEach((d) => {
      result.push(d);
      queue.push((d._id as mongoose.Types.ObjectId).toString());
    });
  }

  return result;
};
