import { api } from '../api/axios';
import { ApiResponse, Employee, PaginationMeta } from '../types';

export interface EmployeeListParams {
  page?: number;
  limit?: number;
  search?: string;
  department?: string;
  role?: string;
  status?: string;
  manager?: string;
  joiningDate?: string;
  sortBy?: string;
  sortOrder?: 'asc' | 'desc';
}

export interface EmployeeListResult {
  employees: Employee[];
  meta: PaginationMeta;
}

const toFormData = (payload: Record<string, unknown>, file?: File | null): FormData => {
  const formData = new FormData();
  Object.entries(payload).forEach(([key, value]) => {
    if (value === undefined || value === null) return;
    if (typeof value === 'object' && !(value instanceof File)) {
      formData.append(key, JSON.stringify(value));
    } else {
      formData.append(key, value as string | Blob);
    }
  });
  if (file) formData.append('profileImage', file);
  return formData;
};

export const employeeService = {
  list: async (params: EmployeeListParams): Promise<EmployeeListResult> => {
    const { data } = await api.get<ApiResponse<Employee[]>>('/employees', { params });
    return { employees: data.data, meta: data.meta as PaginationMeta };
  },

  getById: async (id: string): Promise<Employee> => {
    const { data } = await api.get<ApiResponse<Employee>>(`/employees/${id}`);
    return data.data;
  },

  create: async (payload: Record<string, unknown>, file?: File | null): Promise<Employee> => {
    const formData = toFormData(payload, file);
    const { data } = await api.post<ApiResponse<Employee>>('/employees', formData, {
      headers: { 'Content-Type': 'multipart/form-data' },
    });
    return data.data;
  },

  update: async (
    id: string,
    payload: Record<string, unknown>,
    file?: File | null
  ): Promise<Employee> => {
    const formData = toFormData(payload, file);
    const { data } = await api.put<ApiResponse<Employee>>(`/employees/${id}`, formData, {
      headers: { 'Content-Type': 'multipart/form-data' },
    });
    return data.data;
  },

  remove: async (id: string): Promise<void> => {
    await api.delete(`/employees/${id}`);
  },

  restore: async (id: string): Promise<Employee> => {
    const { data } = await api.patch<ApiResponse<Employee>>(`/employees/${id}/restore`);
    return data.data;
  },

  updateManager: async (id: string, managerId: string): Promise<Employee> => {
    const { data } = await api.patch<ApiResponse<Employee>>(`/employees/${id}/manager`, {
      managerId,
    });
    return data.data;
  },

  updateStatus: async (id: string, status: 'active' | 'inactive'): Promise<Employee> => {
    const { data } = await api.patch<ApiResponse<Employee>>(`/employees/${id}/status`, {
      status,
    });
    return data.data;
  },

  reportees: async (id: string, type: 'direct' | 'all' = 'direct'): Promise<Employee[]> => {
    const { data } = await api.get<ApiResponse<Employee[]>>(`/employees/${id}/reportees`, {
      params: { type },
    });
    return data.data;
  },
};
