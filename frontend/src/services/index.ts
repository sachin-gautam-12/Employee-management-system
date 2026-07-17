import { api } from '../api/axios';
import { ApiResponse, Department, OrgNode, DashboardData } from '../types';

export const departmentService = {
  list: async (): Promise<Department[]> => {
    const { data } = await api.get<ApiResponse<Department[]>>('/departments');
    return data.data;
  },
  create: async (payload: Partial<Department>): Promise<Department> => {
    const { data } = await api.post<ApiResponse<Department>>('/departments', payload);
    return data.data;
  },
  update: async (id: string, payload: Partial<Department>): Promise<Department> => {
    const { data } = await api.put<ApiResponse<Department>>(`/departments/${id}`, payload);
    return data.data;
  },
  remove: async (id: string): Promise<void> => {
    await api.delete(`/departments/${id}`);
  },
};

export const organizationService = {
  tree: async (): Promise<OrgNode[]> => {
    const { data } = await api.get<ApiResponse<OrgNode[]>>('/organization/tree');
    return data.data;
  },
};

export const dashboardService = {
  stats: async (): Promise<DashboardData> => {
    const { data } = await api.get<ApiResponse<DashboardData>>('/dashboard');
    return data.data;
  },
};
