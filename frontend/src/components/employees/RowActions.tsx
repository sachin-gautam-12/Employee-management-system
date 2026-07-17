import React, { useState, useRef, useEffect } from 'react';
import {
  EllipsisVerticalIcon,
  EyeIcon,
  PencilIcon,
  TrashIcon,
  ArrowUturnLeftIcon,
} from '@heroicons/react/24/outline';

interface Props {
  onView: () => void;
  onEdit: () => void;
  onDelete?: () => void;
  onRestore?: () => void;
  canDelete: boolean;
  canEdit: boolean;
  isDeleted?: boolean;
}

export const RowActions: React.FC<Props> = ({
  onView,
  onEdit,
  onDelete,
  onRestore,
  canDelete,
  canEdit,
  isDeleted,
}) => {
  const [open, setOpen] = useState(false);
  const ref = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const handler = (e: MouseEvent) => {
      if (ref.current && !ref.current.contains(e.target as Node)) setOpen(false);
    };
    document.addEventListener('mousedown', handler);
    return () => document.removeEventListener('mousedown', handler);
  }, []);

  return (
    <div className="relative" ref={ref}>
      <button
        onClick={() => setOpen((o) => !o)}
        className="rounded-md p-1.5 text-slate-400 hover:bg-slate-100 dark:hover:bg-slate-700"
      >
        <EllipsisVerticalIcon className="h-5 w-5" />
      </button>
      {open && (
        <div className="absolute right-0 z-10 mt-1 w-40 overflow-hidden rounded-lg border border-slate-200 bg-white py-1 shadow-lg dark:border-slate-700 dark:bg-slate-800">
          <button
            onClick={() => {
              setOpen(false);
              onView();
            }}
            className="flex w-full items-center gap-2 px-3 py-2 text-sm text-slate-700 hover:bg-slate-50 dark:text-slate-200 dark:hover:bg-slate-700"
          >
            <EyeIcon className="h-4 w-4" /> View
          </button>
          {canEdit && (
            <button
              onClick={() => {
                setOpen(false);
                onEdit();
              }}
              className="flex w-full items-center gap-2 px-3 py-2 text-sm text-slate-700 hover:bg-slate-50 dark:text-slate-200 dark:hover:bg-slate-700"
            >
              <PencilIcon className="h-4 w-4" /> Edit
            </button>
          )}
          {isDeleted
            ? onRestore && (
                <button
                  onClick={() => {
                    setOpen(false);
                    onRestore();
                  }}
                  className="flex w-full items-center gap-2 px-3 py-2 text-sm text-teal-600 hover:bg-teal-50 dark:hover:bg-teal-900/30"
                >
                  <ArrowUturnLeftIcon className="h-4 w-4" /> Restore
                </button>
              )
            : canDelete &&
              onDelete && (
                <button
                  onClick={() => {
                    setOpen(false);
                    onDelete();
                  }}
                  className="flex w-full items-center gap-2 px-3 py-2 text-sm text-rose-600 hover:bg-rose-50 dark:hover:bg-rose-900/30"
                >
                  <TrashIcon className="h-4 w-4" /> Delete
                </button>
              )}
        </div>
      )}
    </div>
  );
};
