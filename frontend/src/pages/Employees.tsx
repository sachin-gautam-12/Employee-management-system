import React, { useMemo, useState } from 'react';
import { useNavigate, useSearchParams } from 'react-router-dom';
import {
  PlusIcon,
  MagnifyingGlassIcon,
  ArrowDownTrayIcon,
  UserCircleIcon,
} from '@heroicons/react/24/outline';
import { useEmployees, useDeleteEmployee, useRestoreEmployee } from '../hooks/useEmployees';
import { useDepartments } from '../hooks/useDepartments';
import { useDebounce } from '../hooks/useDebounce';
import { TableSkeleton } from '../components/common/Skeletons';
import { EmptyState } from '../components/common/EmptyState';
import { Pagination } from '../components/common/Pagination';
import { Modal } from '../components/common/Modal';
import { EmployeeForm } from '../components/employees/EmployeeForm';
import { RowActions } from '../components/employees/RowActions';
import { StatusBadge, RoleBadge } from '../components/employees/Badges';
import { useAuth } from '../contexts/AuthContext';
import { Employee } from '../types';

const Employees: React.FC = () => {
  const [searchParams, setSearchParams] = useSearchParams();
  const navigate = useNavigate();
  const { hasRole } = useAuth();
  const canCreate = hasRole('super_admin', 'hr_manager');
  const canDelete = hasRole('super_admin');

  const [search, setSearch] = useState(searchParams.get('search') || '');
  const debouncedSearch = useDebounce(search);
  const [page, setPage] = useState(1);
  const [department, setDepartment] = useState('');
  const [status, setStatus] = useState('');
  const [role, setRole] = useState('');
  const [sortBy, setSortBy] = useState('createdAt');
  const [sortOrder, setSortOrder] = useState<'asc' | 'desc'>('desc');

  const [modalOpen, setModalOpen] = useState(searchParams.get('new') === '1');
  const [editingEmployee, setEditingEmployee] = useState<Employee | null>(null);

  const { data: departments } = useDepartments();
  const { data, isLoading, isError } = useEmployees({
    page,
    limit: 10,
    search: debouncedSearch || undefined,
    department: department || undefined,
    status: status || undefined,
    role: role || undefined,
    sortBy,
    sortOrder,
  });

  const deleteMutation = useDeleteEmployee();
  const restoreMutation = useRestoreEmployee();

  const closeModal = () => {
    setModalOpen(false);
    setEditingEmployee(null);
    if (searchParams.get('new')) {
      searchParams.delete('new');
      setSearchParams(searchParams, { replace: true });
    }
  };

  const handleExportCsv = () => {
    if (!data?.employees.length) return;
    const headers = ['Employee ID', 'Name', 'Email', 'Phone', 'Department', 'Designation', 'Salary', 'Status', 'Joining Date'];
    const rows = data.employees.map((e) => [
      e.employeeId,
      `${e.firstName} ${e.lastName}`,
      e.email,
      e.phone,
      typeof e.department === 'string' ? e.department : e.department.name,
      e.designation,
      e.salary,
      e.status,
      new Date(e.joiningDate).toLocaleDateString(),
    ]);
    const csv = [headers, ...rows].map((r) => r.map((v) => `"${v}"`).join(',')).join('\n');
    const blob = new Blob([csv], { type: 'text/csv' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `employees-page-${page}.csv`;
    a.click();
    URL.revokeObjectURL(url);
  };

  const sortOptions = useMemo(
    () => [
      { value: 'createdAt', label: 'Newest' },
      { value: 'firstName', label: 'Name' },
      { value: 'joiningDate', label: 'Joining Date' },
      { value: 'salary', label: 'Salary' },
      { value: 'department', label: 'Department' },
    ],
    []
  );

  return (
    <div className="space-y-5">
      <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-center">
        <div>
          <h1 className="font-display text-2xl font-bold text-slate-900 dark:text-white">
            Employees
          </h1>
          <p className="text-sm text-slate-500 dark:text-slate-400">
            Manage your organization&apos;s workforce
          </p>
        </div>
        <div className="flex gap-2">
          <button className="btn-secondary" onClick={handleExportCsv}>
            <ArrowDownTrayIcon className="h-4 w-4" /> Export CSV
          </button>
          {canCreate && (
            <button className="btn-primary" onClick={() => setModalOpen(true)}>
              <PlusIcon className="h-4 w-4" /> Add Employee
            </button>
          )}
        </div>
      </div>

      <div className="card flex flex-col gap-3 p-4 sm:flex-row sm:flex-wrap sm:items-center">
        <div className="relative flex-1 sm:min-w-[220px]">
          <MagnifyingGlassIcon className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400" />
          <input
            className="input pl-9"
            placeholder="Search by name, email or ID..."
            value={search}
            onChange={(e) => {
              setSearch(e.target.value);
              setPage(1);
            }}
          />
        </div>
        <select
          className="input sm:w-44"
          value={department}
          onChange={(e) => {
            setDepartment(e.target.value);
            setPage(1);
          }}
        >
          <option value="">All Departments</option>
          {departments?.map((d) => (
            <option key={d._id} value={d._id}>
              {d.name}
            </option>
          ))}
        </select>
        <select
          className="input sm:w-36"
          value={status}
          onChange={(e) => {
            setStatus(e.target.value);
            setPage(1);
          }}
        >
          <option value="">All Status</option>
          <option value="active">Active</option>
          <option value="inactive">Inactive</option>
        </select>
        <select
          className="input sm:w-40"
          value={role}
          onChange={(e) => {
            setRole(e.target.value);
            setPage(1);
          }}
        >
          <option value="">All Roles</option>
          <option value="super_admin">Super Admin</option>
          <option value="hr_manager">HR Manager</option>
          <option value="employee">Employee</option>
        </select>
        <select
          className="input sm:w-40"
          value={sortBy}
          onChange={(e) => setSortBy(e.target.value)}
        >
          {sortOptions.map((o) => (
            <option key={o.value} value={o.value}>
              Sort: {o.label}
            </option>
          ))}
        </select>
        <button
          className="btn-secondary"
          onClick={() => setSortOrder((o) => (o === 'asc' ? 'desc' : 'asc'))}
        >
          {sortOrder === 'asc' ? 'Asc' : 'Desc'}
        </button>
      </div>

      {isLoading && <TableSkeleton />}

      {isError && (
        <EmptyState title="Couldn't load employees" description="Please try again shortly." />
      )}

      {data && data.employees.length === 0 && (
        <EmptyState
          title="No employees found"
          description="Try adjusting your search or filters, or add a new employee."
          action={
            canCreate ? (
              <button className="btn-primary mt-2" onClick={() => setModalOpen(true)}>
                <PlusIcon className="h-4 w-4" /> Add Employee
              </button>
            ) : undefined
          }
        />
      )}

      {data && data.employees.length > 0 && (
        <div className="card overflow-hidden">
          <div className="overflow-x-auto">
            <table className="min-w-full divide-y divide-slate-100 dark:divide-slate-700">
              <thead className="bg-slate-50 dark:bg-slate-800/60">
                <tr>
                  {['Employee', 'ID', 'Department', 'Designation', 'Role', 'Status', ''].map((h) => (
                    <th
                      key={h}
                      className="px-4 py-3 text-left text-xs font-semibold uppercase tracking-wide text-slate-500 dark:text-slate-400"
                    >
                      {h}
                    </th>
                  ))}
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100 dark:divide-slate-700">
                {data.employees.map((emp) => (
                  <tr key={emp._id} className="hover:bg-slate-50 dark:hover:bg-slate-800/40">
                    <td className="whitespace-nowrap px-4 py-3">
                      <div className="flex items-center gap-3">
                        {emp.profileImage ? (
                          <img
                            src={emp.profileImage}
                            alt=""
                            className="h-9 w-9 rounded-full object-cover"
                          />
                        ) : (
                          <UserCircleIcon className="h-9 w-9 text-slate-300" />
                        )}
                        <div>
                          <p className="text-sm font-medium text-slate-800 dark:text-slate-100">
                            {emp.firstName} {emp.lastName}
                          </p>
                          <p className="text-xs text-slate-400">{emp.email}</p>
                        </div>
                      </div>
                    </td>
                    <td className="whitespace-nowrap px-4 py-3 text-sm text-slate-500">
                      {emp.employeeId}
                    </td>
                    <td className="whitespace-nowrap px-4 py-3 text-sm text-slate-500">
                      {typeof emp.department === 'string' ? emp.department : emp.department.name}
                    </td>
                    <td className="whitespace-nowrap px-4 py-3 text-sm text-slate-500">
                      {emp.designation}
                    </td>
                    <td className="whitespace-nowrap px-4 py-3">
                      <RoleBadge role={emp.role} />
                    </td>
                    <td className="whitespace-nowrap px-4 py-3">
                      <StatusBadge status={emp.status} />
                    </td>
                    <td className="whitespace-nowrap px-4 py-3 text-right">
                      <RowActions
                        canEdit
                        canDelete={canDelete}
                        onView={() => navigate(`/employees/${emp._id}`)}
                        onEdit={() => setEditingEmployee(emp)}
                        onDelete={() => {
                          if (confirm(`Delete ${emp.firstName} ${emp.lastName}?`)) {
                            deleteMutation.mutate(emp._id);
                          }
                        }}
                        onRestore={() => restoreMutation.mutate(emp._id)}
                      />
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
          {data.meta && <Pagination meta={data.meta} onPageChange={setPage} />}
        </div>
      )}

      <Modal
        isOpen={modalOpen || !!editingEmployee}
        onClose={closeModal}
        title={editingEmployee ? 'Edit Employee' : 'Add New Employee'}
        maxWidth="max-w-2xl"
      >
        <EmployeeForm employee={editingEmployee} onSuccess={closeModal} onCancel={closeModal} />
      </Modal>
    </div>
  );
};

export default Employees;
