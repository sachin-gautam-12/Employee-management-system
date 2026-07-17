import React from 'react';
import { NavLink } from 'react-router-dom';
import {
  HomeIcon,
  UsersIcon,
  UserGroupIcon,
  Squares2X2Icon,
  UserCircleIcon,
} from '@heroicons/react/24/outline';
import { useAuth } from '../../contexts/AuthContext';

const navItems = [
  { to: '/dashboard', label: 'Dashboard', icon: HomeIcon, roles: ['super_admin', 'hr_manager', 'employee'] },
  { to: '/employees', label: 'Employees', icon: UsersIcon, roles: ['super_admin', 'hr_manager'] },
  { to: '/organization', label: 'Organization', icon: Squares2X2Icon, roles: ['super_admin', 'hr_manager', 'employee'] },
  { to: '/departments', label: 'Departments', icon: UserGroupIcon, roles: ['super_admin', 'hr_manager'] },
  { to: '/profile', label: 'My Profile', icon: UserCircleIcon, roles: ['super_admin', 'hr_manager', 'employee'] },
];

interface Props {
  isOpen: boolean;
  onClose: () => void;
}

export const Sidebar: React.FC<Props> = ({ isOpen, onClose }) => {
  const { user } = useAuth();

  const items = navItems.filter((item) => !user || item.roles.includes(user.role));

  return (
    <>
      {isOpen && (
        <div
          className="fixed inset-0 z-30 bg-slate-900/40 lg:hidden"
          onClick={onClose}
          aria-hidden
        />
      )}
      <aside
        className={`fixed inset-y-0 left-0 z-40 w-64 transform border-r border-slate-200 bg-white transition-transform duration-200 dark:border-slate-800 dark:bg-slate-900 lg:static lg:translate-x-0 ${
          isOpen ? 'translate-x-0' : '-translate-x-full'
        }`}
      >
        <div className="flex h-16 items-center gap-2 border-b border-slate-100 px-6 dark:border-slate-800">
          <div className="flex h-8 w-8 items-center justify-center rounded-lg bg-brand-600 font-display text-sm font-bold text-white">
            E
          </div>
          <span className="font-display text-lg font-bold text-slate-900 dark:text-white">
            EMS
          </span>
        </div>
        <nav className="flex flex-col gap-1 px-3 py-4">
          {items.map(({ to, label, icon: Icon }) => (
            <NavLink
              key={to}
              to={to}
              onClick={onClose}
              className={({ isActive }) =>
                `flex items-center gap-3 rounded-lg px-3 py-2.5 text-sm font-medium transition-colors ${
                  isActive
                    ? 'bg-brand-50 text-brand-700 dark:bg-brand-900/40 dark:text-brand-300'
                    : 'text-slate-600 hover:bg-slate-50 dark:text-slate-300 dark:hover:bg-slate-800'
                }`
              }
            >
              <Icon className="h-5 w-5" />
              {label}
            </NavLink>
          ))}
        </nav>
        <div className="absolute bottom-0 w-full border-t border-slate-100 p-4 text-xs text-slate-400 dark:border-slate-800">
          EMS v1.0.0 &middot; Production Build
        </div>
      </aside>
    </>
  );
};
