export type Role = 'super_admin' | 'hr_manager' | 'employee';
export type EmployeeStatus = 'active' | 'inactive';

export interface Department {
  _id: string;
  name: string;
  code: string;
  description?: string;
}

export interface EmergencyContact {
  name: string;
  relationship: string;
  phone: string;
}

export interface Address {
  line1: string;
  line2?: string;
  city: string;
  state: string;
  postalCode: string;
  country: string;
}

export interface ManagerRef {
  _id: string;
  firstName: string;
  lastName: string;
  employeeId: string;
  designation?: string;
}

export interface Employee {
  _id: string;
  employeeId: string;
  profileImage?: string;
  firstName: string;
  lastName: string;
  fullName: string;
  email: string;
  phone: string;
  department: Department | string;
  designation: string;
  salary: number;
  joiningDate: string;
  status: EmployeeStatus;
  role: Role;
  reportingManager?: ManagerRef | string | null;
  address?: Address;
  emergencyContact?: EmergencyContact;
  isDeleted: boolean;
  deletedAt?: string | null;
  createdAt: string;
  updatedAt: string;
}

export interface CurrentUser {
  id: string;
  email: string;
  role: Role;
  employee: Employee | null;
}

export interface PaginationMeta {
  page: number;
  limit: number;
  total: number;
  totalPages: number;
}

export interface ApiResponse<T> {
  success: boolean;
  message: string;
  data: T;
  meta?: PaginationMeta;
}

export interface OrgNode {
  _id: string;
  employeeId: string;
  fullName: string;
  designation: string;
  department: Department;
  profileImage?: string;
  status: EmployeeStatus;
  children: OrgNode[];
}

export interface DashboardData {
  cards: {
    totalEmployees: number;
    activeEmployees: number;
    inactiveEmployees: number;
    departmentCount: number;
  };
  charts: {
    byDepartment: { department: string; count: number }[];
    byRole: { role: string; count: number }[];
    activeVsInactive: { status: string; count: number }[];
    monthlyJoiningTrend: { month: string; count: number }[];
  };
  recentEmployees: Employee[];
  recentActivity: {
    _id: string;
    action: string;
    message: string;
    createdAt: string;
    actor: { email: string; role: Role };
  }[];
}
