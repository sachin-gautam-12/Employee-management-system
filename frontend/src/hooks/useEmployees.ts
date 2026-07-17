import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import toast from 'react-hot-toast';
import { employeeService, EmployeeListParams } from '../services/employeeService';
import { getErrorMessage } from '../api/axios';

export const useEmployees = (params: EmployeeListParams) =>
  useQuery({
    queryKey: ['employees', params],
    queryFn: () => employeeService.list(params),
  });

export const useEmployee = (id?: string) =>
  useQuery({
    queryKey: ['employee', id],
    queryFn: () => employeeService.getById(id as string),
    enabled: !!id,
  });

export const useCreateEmployee = () => {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: ({ payload, file }: { payload: Record<string, unknown>; file?: File | null }) =>
      employeeService.create(payload, file),
    onSuccess: () => {
      toast.success('Employee created successfully');
      qc.invalidateQueries({ queryKey: ['employees'] });
      qc.invalidateQueries({ queryKey: ['dashboard'] });
      qc.invalidateQueries({ queryKey: ['organization-tree'] });
    },
    onError: (err) => toast.error(getErrorMessage(err)),
  });
};

export const useUpdateEmployee = () => {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: ({
      id,
      payload,
      file,
    }: {
      id: string;
      payload: Record<string, unknown>;
      file?: File | null;
    }) => employeeService.update(id, payload, file),
    onSuccess: (_data, variables) => {
      toast.success('Employee updated successfully');
      qc.invalidateQueries({ queryKey: ['employees'] });
      qc.invalidateQueries({ queryKey: ['employee', variables.id] });
      qc.invalidateQueries({ queryKey: ['dashboard'] });
      qc.invalidateQueries({ queryKey: ['organization-tree'] });
    },
    onError: (err) => toast.error(getErrorMessage(err)),
  });
};

export const useDeleteEmployee = () => {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: (id: string) => employeeService.remove(id),
    onSuccess: () => {
      toast.success('Employee moved to trash');
      qc.invalidateQueries({ queryKey: ['employees'] });
      qc.invalidateQueries({ queryKey: ['dashboard'] });
    },
    onError: (err) => toast.error(getErrorMessage(err)),
  });
};

export const useRestoreEmployee = () => {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: (id: string) => employeeService.restore(id),
    onSuccess: () => {
      toast.success('Employee restored');
      qc.invalidateQueries({ queryKey: ['employees'] });
      qc.invalidateQueries({ queryKey: ['dashboard'] });
    },
    onError: (err) => toast.error(getErrorMessage(err)),
  });
};

export const useUpdateManager = () => {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: ({ id, managerId }: { id: string; managerId: string }) =>
      employeeService.updateManager(id, managerId),
    onSuccess: () => {
      toast.success('Reporting manager updated');
      qc.invalidateQueries({ queryKey: ['employees'] });
      qc.invalidateQueries({ queryKey: ['organization-tree'] });
    },
    onError: (err) => toast.error(getErrorMessage(err)),
  });
};

export const useUpdateStatus = () => {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: ({ id, status }: { id: string; status: 'active' | 'inactive' }) =>
      employeeService.updateStatus(id, status),
    onSuccess: () => {
      toast.success('Status updated');
      qc.invalidateQueries({ queryKey: ['employees'] });
      qc.invalidateQueries({ queryKey: ['dashboard'] });
    },
    onError: (err) => toast.error(getErrorMessage(err)),
  });
};
