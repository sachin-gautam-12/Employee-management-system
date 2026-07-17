import React from 'react';

export const Skeleton: React.FC<{ className?: string }> = ({ className = '' }) => (
  <div className={`animate-pulse rounded-md bg-slate-200 dark:bg-slate-700 ${className}`} />
);

export const CardSkeleton: React.FC = () => (
  <div className="card p-5">
    <Skeleton className="mb-3 h-4 w-24" />
    <Skeleton className="h-8 w-16" />
  </div>
);

export const TableSkeleton: React.FC<{ rows?: number; cols?: number }> = ({
  rows = 6,
  cols = 5,
}) => (
  <div className="card overflow-hidden">
    <div className="space-y-3 p-4">
      {Array.from({ length: rows }).map((_, r) => (
        <div key={r} className="flex gap-4">
          {Array.from({ length: cols }).map((__, c) => (
            <Skeleton key={c} className="h-6 flex-1" />
          ))}
        </div>
      ))}
    </div>
  </div>
);

export const ChartSkeleton: React.FC = () => (
  <div className="card p-5">
    <Skeleton className="mb-4 h-4 w-32" />
    <Skeleton className="h-56 w-full" />
  </div>
);
