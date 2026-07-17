import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import toast from 'react-hot-toast';
import { departmentService, dashboardService, organizationService } from '../services';
import { getErrorMessage } from '../api/axios';
import { Department } from '../types';

export const useDepartments = () =>
  useQuery({ queryKey: ['departments'], queryFn: departmentService.list });

export const useCreateDepartment = () => {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: (payload: Partial<Department>) => departmentService.create(payload),
    onSuccess: () => {
      toast.success('Department created');
      qc.invalidateQueries({ queryKey: ['departments'] });
    },
    onError: (err) => toast.error(getErrorMessage(err)),
  });
};

export const useUpdateDepartment = () => {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: ({ id, payload }: { id: string; payload: Partial<Department> }) =>
      departmentService.update(id, payload),
    onSuccess: () => {
      toast.success('Department updated');
      qc.invalidateQueries({ queryKey: ['departments'] });
    },
    onError: (err) => toast.error(getErrorMessage(err)),
  });
};

export const useDeleteDepartment = () => {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: (id: string) => departmentService.remove(id),
    onSuccess: () => {
      toast.success('Department deleted');
      qc.invalidateQueries({ queryKey: ['departments'] });
    },
    onError: (err) => toast.error(getErrorMessage(err)),
  });
};

export const useDashboard = () =>
  useQuery({ queryKey: ['dashboard'], queryFn: dashboardService.stats, refetchInterval: 60_000 });

export const useOrganizationTree = () =>
  useQuery({ queryKey: ['organization-tree'], queryFn: organizationService.tree });
