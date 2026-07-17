import React, { useState } from 'react';
import { useParams, useNavigate, Link } from 'react-router-dom';
import { useQuery } from '@tanstack/react-query';
import {
  ArrowLeftIcon,
  PencilIcon,
  UserCircleIcon,
  EnvelopeIcon,
  PhoneIcon,
  CalendarIcon,
  BanknotesIcon,
} from '@heroicons/react/24/outline';
import { useEmployee } from '../hooks/useEmployees';
import { employeeService } from '../services/employeeService';
import { StatusBadge, RoleBadge } from '../components/employees/Badges';
import { Modal } from '../components/common/Modal';
import { EmployeeForm } from '../components/employees/EmployeeForm';
import { useAuth } from '../contexts/AuthContext';
import { TableSkeleton } from '../components/common/Skeletons';

const EmployeeDetail: React.FC = () => {
  const { id } = useParams<{ id: string }>();
  const navigate = useNavigate();
  const { hasRole, user } = useAuth();
  const { data: employee, isLoading } = useEmployee(id);
  const [editOpen, setEditOpen] = useState(false);

  const { data: directReports } = useQuery({
    queryKey: ['reportees', id],
    queryFn: () => employeeService.reportees(id as string, 'direct'),
    enabled: !!id,
  });

  const canEdit =
    hasRole('super_admin', 'hr_manager') || user?.employee?._id === id;

  if (isLoading) return <TableSkeleton rows={4} cols={3} />;
  if (!employee) return null;

  const manager =
    employee.reportingManager && typeof employee.reportingManager !== 'string'
      ? employee.reportingManager
      : null;

  return (
    <div className="space-y-5">
      <button onClick={() => navigate(-1)} className="btn-secondary">
        <ArrowLeftIcon className="h-4 w-4" /> Back
      </button>

      <div className="card overflow-hidden">
        <div className="bg-gradient-to-r from-brand-600 to-brand-500 px-6 py-8">
          <div className="flex flex-col items-center gap-4 sm:flex-row">
            {employee.profileImage ? (
              <img
                src={employee.profileImage}
                alt=""
                className="h-20 w-20 rounded-full border-4 border-white object-cover"
              />
            ) : (
              <UserCircleIcon className="h-20 w-20 rounded-full border-4 border-white bg-white text-slate-300" />
            )}
            <div className="text-center text-white sm:text-left">
              <h1 className="font-display text-xl font-bold">
                {employee.firstName} {employee.lastName}
              </h1>
              <p className="text-brand-100">{employee.designation}</p>
              <div className="mt-2 flex flex-wrap justify-center gap-2 sm:justify-start">
                <RoleBadge role={employee.role} />
                <StatusBadge status={employee.status} />
              </div>
            </div>
            {canEdit && (
              <button
                onClick={() => setEditOpen(true)}
                className="btn-secondary ml-auto self-start"
              >
                <PencilIcon className="h-4 w-4" /> Edit
              </button>
            )}
          </div>
        </div>

        <div className="grid grid-cols-1 gap-6 p-6 sm:grid-cols-2 lg:grid-cols-3">
          <InfoItem icon={<EnvelopeIcon className="h-4 w-4" />} label="Email" value={employee.email} />
          <InfoItem icon={<PhoneIcon className="h-4 w-4" />} label="Phone" value={employee.phone} />
          <InfoItem
            icon={<CalendarIcon className="h-4 w-4" />}
            label="Joining Date"
            value={new Date(employee.joiningDate).toLocaleDateString()}
          />
          <InfoItem
            icon={<BanknotesIcon className="h-4 w-4" />}
            label="Salary"
            value={`$${employee.salary.toLocaleString()}`}
          />
          <InfoItem
            label="Department"
            value={typeof employee.department === 'string' ? employee.department : employee.department.name}
          />
          <InfoItem label="Employee ID" value={employee.employeeId} />
          <InfoItem
            label="Reporting Manager"
            value={manager ? `${manager.firstName} ${manager.lastName}` : 'None (Top of hierarchy)'}
          />
        </div>

        {(employee.address?.line1 || employee.emergencyContact?.name) && (
          <div className="grid grid-cols-1 gap-6 border-t border-slate-100 p-6 sm:grid-cols-2 dark:border-slate-700">
            {employee.address?.line1 && (
              <div>
                <h3 className="mb-2 text-sm font-semibold text-slate-700 dark:text-slate-200">
                  Address
                </h3>
                <p className="text-sm text-slate-500">
                  {employee.address.line1}
                  {employee.address.line2 ? `, ${employee.address.line2}` : ''}
                  <br />
                  {employee.address.city}, {employee.address.state} {employee.address.postalCode}
                  <br />
                  {employee.address.country}
                </p>
              </div>
            )}
            {employee.emergencyContact?.name && (
              <div>
                <h3 className="mb-2 text-sm font-semibold text-slate-700 dark:text-slate-200">
                  Emergency Contact
                </h3>
                <p className="text-sm text-slate-500">
                  {employee.emergencyContact.name} ({employee.emergencyContact.relationship})
                  <br />
                  {employee.emergencyContact.phone}
                </p>
              </div>
            )}
          </div>
        )}
      </div>

      {directReports && directReports.length > 0 && (
        <div className="card p-6">
          <h3 className="mb-4 text-sm font-semibold text-slate-700 dark:text-slate-200">
            Direct Reports ({directReports.length})
          </h3>
          <div className="grid grid-cols-1 gap-3 sm:grid-cols-2 lg:grid-cols-3">
            {directReports.map((r) => (
              <Link
                key={r._id}
                to={`/employees/${r._id}`}
                className="flex items-center gap-3 rounded-lg border border-slate-100 p-3 hover:bg-slate-50 dark:border-slate-700 dark:hover:bg-slate-800"
              >
                <UserCircleIcon className="h-8 w-8 text-slate-300" />
                <div>
                  <p className="text-sm font-medium text-slate-800 dark:text-slate-100">
                    {r.firstName} {r.lastName}
                  </p>
                  <p className="text-xs text-slate-400">{r.designation}</p>
                </div>
              </Link>
            ))}
          </div>
        </div>
      )}

      <Modal isOpen={editOpen} onClose={() => setEditOpen(false)} title="Edit Employee" maxWidth="max-w-2xl">
        <EmployeeForm employee={employee} onSuccess={() => setEditOpen(false)} onCancel={() => setEditOpen(false)} />
      </Modal>
    </div>
  );
};

const InfoItem: React.FC<{ icon?: React.ReactNode; label: string; value: string }> = ({
  icon,
  label,
  value,
}) => (
  <div>
    <p className="mb-1 flex items-center gap-1.5 text-xs font-medium uppercase tracking-wide text-slate-400">
      {icon}
      {label}
    </p>
    <p className="text-sm font-medium text-slate-800 dark:text-slate-100">{value}</p>
  </div>
);

export default EmployeeDetail;
