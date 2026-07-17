import React from 'react';
import { useOrganizationTree } from '../hooks/useDepartments';
import { OrgTreeNode } from '../components/organization/OrgTreeNode';
import { TableSkeleton } from '../components/common/Skeletons';
import { EmptyState } from '../components/common/EmptyState';

const Organization: React.FC = () => {
  const { data: tree, isLoading, isError } = useOrganizationTree();

  return (
    <div className="space-y-5">
      <div>
        <h1 className="font-display text-2xl font-bold text-slate-900 dark:text-white">
          Organization Hierarchy
        </h1>
        <p className="text-sm text-slate-500 dark:text-slate-400">
          Full reporting structure across the company
        </p>
      </div>

      {isLoading && <TableSkeleton rows={5} cols={1} />}
      {isError && (
        <EmptyState title="Couldn't load the organization tree" description="Please try again." />
      )}

      {tree && tree.length === 0 && (
        <EmptyState
          title="No organization structure yet"
          description="Add employees and assign reporting managers to see the hierarchy here."
        />
      )}

      {tree && tree.length > 0 && (
        <div className="card overflow-x-auto p-6">
          {tree.map((root) => (
            <OrgTreeNode key={root._id} node={root} />
          ))}
        </div>
      )}
    </div>
  );
};

export default Organization;
