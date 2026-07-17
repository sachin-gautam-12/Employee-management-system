import React from 'react';
import { InboxIcon } from '@heroicons/react/24/outline';

interface Props {
  title: string;
  description?: string;
  action?: React.ReactNode;
  icon?: React.ReactNode;
}

export const EmptyState: React.FC<Props> = ({ title, description, action, icon }) => (
  <div className="flex flex-col items-center justify-center gap-3 py-16 text-center">
    <div className="rounded-full bg-slate-100 p-4 text-slate-400 dark:bg-slate-800">
      {icon || <InboxIcon className="h-8 w-8" />}
    </div>
    <h3 className="text-base font-semibold text-slate-800 dark:text-slate-100">{title}</h3>
    {description && (
      <p className="max-w-sm text-sm text-slate-500 dark:text-slate-400">{description}</p>
    )}
    {action}
  </div>
);
