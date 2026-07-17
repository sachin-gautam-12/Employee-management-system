import React from 'react';
import { Link } from 'react-router-dom';
import {
  UsersIcon,
  CheckCircleIcon,
  XCircleIcon,
  BuildingOffice2Icon,
  PlusIcon,
  DocumentArrowDownIcon,
  ShareIcon,
} from '@heroicons/react/24/outline';
import { useDashboard } from '../hooks/useDepartments';
import { StatCard } from '../components/dashboard/StatCard';
import {
  DepartmentBarChart,
  ActiveInactivePieChart,
  JoiningTrendChart,
  RoleBarChart,
} from '../components/dashboard/Charts';
import { CardSkeleton, ChartSkeleton } from '../components/common/Skeletons';
import { EmptyState } from '../components/common/EmptyState';
import { useAuth } from '../contexts/AuthContext';

const Dashboard: React.FC = () => {
  const { data, isLoading, isError } = useDashboard();
  const { hasRole, user } = useAuth();
  const canManage = hasRole('super_admin', 'hr_manager');

  return (
    <div className="space-y-6">
      <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-center">
        <div>
          <h1 className="font-display text-2xl font-bold text-slate-900 dark:text-white">
            Welcome back{user?.employee ? `, ${user.employee.firstName}` : ''}
          </h1>
          <p className="text-sm text-slate-500 dark:text-slate-400">
            Here&apos;s what&apos;s happening across your organization today.
          </p>
        </div>
        {canManage && (
          <div className="flex gap-2">
            <Link to="/employees" className="btn-secondary">
              <DocumentArrowDownIcon className="h-4 w-4" /> View Employees
            </Link>
            <Link to="/employees?new=1" className="btn-primary">
              <PlusIcon className="h-4 w-4" /> Add Employee
            </Link>
          </div>
        )}
      </div>

      {isLoading && (
        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4">
          {Array.from({ length: 4 }).map((_, i) => (
            <CardSkeleton key={i} />
          ))}
        </div>
      )}

      {isError && (
        <EmptyState
          title="Couldn't load dashboard data"
          description="Please check your connection and try refreshing the page."
        />
      )}

      {data && (
        <>
          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4">
            <StatCard
              index={0}
              label="Total Employees"
              value={data.cards.totalEmployees}
              icon={<UsersIcon className="h-6 w-6 text-brand-600" />}
              accent="bg-brand-50 dark:bg-brand-900/30"
            />
            <StatCard
              index={1}
              label="Active Employees"
              value={data.cards.activeEmployees}
              icon={<CheckCircleIcon className="h-6 w-6 text-teal-600" />}
              accent="bg-teal-50 dark:bg-teal-900/30"
            />
            <StatCard
              index={2}
              label="Inactive Employees"
              value={data.cards.inactiveEmployees}
              icon={<XCircleIcon className="h-6 w-6 text-rose-600" />}
              accent="bg-rose-50 dark:bg-rose-900/30"
            />
            <StatCard
              index={3}
              label="Departments"
              value={data.cards.departmentCount}
              icon={<BuildingOffice2Icon className="h-6 w-6 text-amber-600" />}
              accent="bg-amber-50 dark:bg-amber-900/30"
            />
          </div>

          <div className="grid grid-cols-1 gap-4 lg:grid-cols-2">
            <DepartmentBarChart data={data.charts.byDepartment} />
            <ActiveInactivePieChart data={data.charts.activeVsInactive} />
            <JoiningTrendChart data={data.charts.monthlyJoiningTrend} />
            <RoleBarChart data={data.charts.byRole} />
          </div>

          <div className="grid grid-cols-1 gap-4 lg:grid-cols-2">
            <div className="card p-5">
              <h3 className="mb-4 text-sm font-semibold text-slate-700 dark:text-slate-200">
                Recent Employees
              </h3>
              {data.recentEmployees.length === 0 ? (
                <EmptyState title="No employees yet" description="New hires will show up here." />
              ) : (
                <ul className="divide-y divide-slate-100 dark:divide-slate-700">
                  {data.recentEmployees.map((emp) => (
                    <li key={emp._id} className="flex items-center justify-between py-3">
                      <div className="flex items-center gap-3">
                        <div className="flex h-9 w-9 items-center justify-center rounded-full bg-brand-100 text-sm font-semibold text-brand-700 dark:bg-brand-900/40 dark:text-brand-300">
                          {emp.firstName[0]}
                          {emp.lastName[0]}
                        </div>
                        <div>
                          <p className="text-sm font-medium text-slate-800 dark:text-slate-100">
                            {emp.firstName} {emp.lastName}
                          </p>
                          <p className="text-xs text-slate-400">{emp.designation}</p>
                        </div>
                      </div>
                      <span className="text-xs text-slate-400">{emp.employeeId}</span>
                    </li>
                  ))}
                </ul>
              )}
            </div>

            <div className="card p-5">
              <h3 className="mb-4 text-sm font-semibold text-slate-700 dark:text-slate-200">
                Recent Activity
              </h3>
              {data.recentActivity.length === 0 ? (
                <EmptyState
                  title="No activity yet"
                  description="Actions like creating or updating employees will appear here."
                  icon={<ShareIcon className="h-8 w-8" />}
                />
              ) : (
                <ul className="space-y-3">
                  {data.recentActivity.map((log) => (
                    <li key={log._id} className="flex items-start gap-3 text-sm">
                      <span className="mt-1.5 h-1.5 w-1.5 shrink-0 rounded-full bg-brand-500" />
                      <div>
                        <p className="text-slate-700 dark:text-slate-200">{log.message}</p>
                        <p className="text-xs text-slate-400">
                          {log.actor?.email} &middot; {new Date(log.createdAt).toLocaleString()}
                        </p>
                      </div>
                    </li>
                  ))}
                </ul>
              )}
            </div>
          </div>
        </>
      )}

      {isLoading && (
        <div className="grid grid-cols-1 gap-4 lg:grid-cols-2">
          <ChartSkeleton />
          <ChartSkeleton />
        </div>
      )}
    </div>
  );
};

export default Dashboard;
