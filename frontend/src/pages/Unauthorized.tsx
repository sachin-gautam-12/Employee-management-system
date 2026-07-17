import React from 'react';
import { Link } from 'react-router-dom';
import { ShieldExclamationIcon } from '@heroicons/react/24/outline';

const Unauthorized: React.FC = () => (
  <div className="flex min-h-screen flex-col items-center justify-center gap-4 bg-surface-light px-6 text-center dark:bg-surface-dark">
    <ShieldExclamationIcon className="h-16 w-16 text-amber-500" />
    <h1 className="text-xl font-semibold text-slate-800 dark:text-slate-100">Access denied</h1>
    <p className="max-w-sm text-sm text-slate-500 dark:text-slate-400">
      You don&apos;t have permission to view this page with your current role.
    </p>
    <Link to="/dashboard" className="btn-primary">
      Back to Dashboard
    </Link>
  </div>
);

export default Unauthorized;
