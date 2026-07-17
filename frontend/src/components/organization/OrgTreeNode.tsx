import React, { useState } from 'react';
import { Link } from 'react-router-dom';
import { ChevronDownIcon, ChevronRightIcon, UserCircleIcon } from '@heroicons/react/24/outline';
import { OrgNode } from '../../types';

interface Props {
  node: OrgNode;
  depth?: number;
}

export const OrgTreeNode: React.FC<Props> = ({ node, depth = 0 }) => {
  const [expanded, setExpanded] = useState(depth < 2);
  const hasChildren = node.children.length > 0;

  return (
    <div className={depth > 0 ? 'ml-6 border-l border-slate-200 pl-4 dark:border-slate-700' : ''}>
      <div className="flex items-center gap-2 py-2">
        {hasChildren ? (
          <button
            onClick={() => setExpanded((e) => !e)}
            className="rounded p-0.5 text-slate-400 hover:bg-slate-100 dark:hover:bg-slate-700"
          >
            {expanded ? (
              <ChevronDownIcon className="h-4 w-4" />
            ) : (
              <ChevronRightIcon className="h-4 w-4" />
            )}
          </button>
        ) : (
          <span className="w-5" />
        )}
        <Link
          to={`/employees/${node._id}`}
          className="flex items-center gap-2 rounded-lg border border-slate-200 bg-white px-3 py-2 shadow-sm hover:border-brand-300 dark:border-slate-700 dark:bg-slate-800"
        >
          {node.profileImage ? (
            <img src={node.profileImage} alt="" className="h-8 w-8 rounded-full object-cover" />
          ) : (
            <UserCircleIcon className="h-8 w-8 text-slate-300" />
          )}
          <div>
            <p className="text-sm font-medium text-slate-800 dark:text-slate-100">
              {node.fullName}
            </p>
            <p className="text-xs text-slate-400">{node.designation}</p>
          </div>
          {hasChildren && (
            <span className="ml-2 rounded-full bg-brand-50 px-2 py-0.5 text-xs font-medium text-brand-700 dark:bg-brand-900/40 dark:text-brand-300">
              {node.children.length}
            </span>
          )}
        </Link>
      </div>
      {expanded && hasChildren && (
        <div>
          {node.children.map((child) => (
            <OrgTreeNode key={child._id} node={child} depth={depth + 1} />
          ))}
        </div>
      )}
    </div>
  );
};
