import React from 'react';
import { Link } from 'react-router-dom';

const NotFound: React.FC = () => (
  <div className="flex min-h-screen flex-col items-center justify-center gap-4 bg-surface-light px-6 text-center dark:bg-surface-dark">
    <p className="font-display text-6xl font-bold text-brand-600">404</p>
    <h1 className="text-xl font-semibold text-slate-800 dark:text-slate-100">Page not found</h1>
    <p className="max-w-sm text-sm text-slate-500 dark:text-slate-400">
      The page you&apos;re looking for doesn&apos;t exist or has been moved.
    </p>
    <Link to="/dashboard" className="btn-primary">
      Back to Dashboard
    </Link>
  </div>
);

export default NotFound;
