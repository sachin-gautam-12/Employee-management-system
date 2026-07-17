import React from 'react';

export const StatusBadge: React.FC<{ status: 'active' | 'inactive' }> = ({ status }) => (
  <span
    className={`inline-flex items-center rounded-full px-2.5 py-0.5 text-xs font-medium ${
      status === 'active'
        ? 'bg-teal-50 text-teal-700 dark:bg-teal-900/30 dark:text-teal-300'
        : 'bg-rose-50 text-rose-700 dark:bg-rose-900/30 dark:text-rose-300'
    }`}
  >
    {status === 'active' ? 'Active' : 'Inactive'}
  </span>
);

const roleStyles: Record<string, string> = {
  super_admin: 'bg-brand-50 text-brand-700 dark:bg-brand-900/30 dark:text-brand-300',
  hr_manager: 'bg-amber-50 text-amber-700 dark:bg-amber-900/30 dark:text-amber-300',
  employee: 'bg-slate-100 text-slate-700 dark:bg-slate-700 dark:text-slate-200',
};

const roleLabels: Record<string, string> = {
  super_admin: 'Super Admin',
  hr_manager: 'HR Manager',
  employee: 'Employee',
};

export const RoleBadge: React.FC<{ role: string }> = ({ role }) => (
  <span className={`inline-flex items-center rounded-full px-2.5 py-0.5 text-xs font-medium ${roleStyles[role]}`}>
    {roleLabels[role] || role}
  </span>
);
