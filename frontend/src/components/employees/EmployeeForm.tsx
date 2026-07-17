import React, { useEffect, useState } from 'react';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { z } from 'zod';
import { useDepartments } from '../../hooks/useDepartments';
import { useEmployees } from '../../hooks/useEmployees';
import { useCreateEmployee, useUpdateEmployee } from '../../hooks/useEmployees';
import { Employee } from '../../types';
import { useAuth } from '../../contexts/AuthContext';

const PASSWORD_REGEX = /^(?=.*[a-z])(?=.*[A-Z])(?=.*\d)(?=.*[@$!%*?&#^()_\-+=]).{8,}$/;

const baseSchema = z.object({
  firstName: z.string().min(1, 'First name is required'),
  lastName: z.string().min(1, 'Last name is required'),
  email: z.string().email('Enter a valid email'),
  phone: z.string().min(7, 'Enter a valid phone number'),
  department: z.string().min(1, 'Select a department'),
  designation: z.string().min(1, 'Designation is required'),
  salary: z.coerce.number().min(0, 'Salary must be positive'),
  joiningDate: z.string().min(1, 'Joining date is required'),
  role: z.enum(['super_admin', 'hr_manager', 'employee']),
  reportingManager: z.string().optional(),
  addressLine1: z.string().optional(),
  city: z.string().optional(),
  state: z.string().optional(),
  postalCode: z.string().optional(),
  country: z.string().optional(),
  emergencyName: z.string().optional(),
  emergencyRelationship: z.string().optional(),
  emergencyPhone: z.string().optional(),
});

const createSchema = baseSchema.extend({
  password: z.string().regex(PASSWORD_REGEX, 'Min 8 chars incl. upper, lower, number & symbol'),
});

type CreateValues = z.infer<typeof createSchema>;

interface Props {
  employee?: Employee | null;
  onSuccess: () => void;
  onCancel: () => void;
}

export const EmployeeForm: React.FC<Props> = ({ employee, onSuccess, onCancel }) => {
  const isEdit = !!employee;
  const { user } = useAuth();
  const isSelf = isEdit && user?.employee?._id === employee?._id;
  const isEmployeeRole = user?.role === 'employee';
  const isHr = user?.role === 'hr_manager';

  const { data: departments } = useDepartments();
  const { data: employeeList } = useEmployees({ limit: 100 });
  const createMutation = useCreateEmployee();
  const updateMutation = useUpdateEmployee();
  const [file, setFile] = useState<File | null>(null);

  const schema = isEdit ? baseSchema.partial() : createSchema;

  const {
    register,
    handleSubmit,
    reset,
    formState: { errors, isSubmitting },
  } = useForm<CreateValues>({
    resolver: zodResolver(schema as typeof createSchema),
  });

  useEffect(() => {
    if (employee) {
      reset({
        firstName: employee.firstName,
        lastName: employee.lastName,
        email: employee.email,
        phone: employee.phone,
        department:
          typeof employee.department === 'string' ? employee.department : employee.department._id,
        designation: employee.designation,
        salary: employee.salary,
        joiningDate: employee.joiningDate?.slice(0, 10),
        role: employee.role,
        reportingManager:
          typeof employee.reportingManager === 'string'
            ? employee.reportingManager
            : employee.reportingManager?._id || '',
        addressLine1: employee.address?.line1 || '',
        city: employee.address?.city || '',
        state: employee.address?.state || '',
        postalCode: employee.address?.postalCode || '',
        country: employee.address?.country || '',
        emergencyName: employee.emergencyContact?.name || '',
        emergencyRelationship: employee.emergencyContact?.relationship || '',
        emergencyPhone: employee.emergencyContact?.phone || '',
      });
    }
  }, [employee, reset]);

  const onSubmit = async (values: CreateValues) => {
    const payload: Record<string, unknown> = {
      address: {
        line1: values.addressLine1,
        city: values.city,
        state: values.state,
        postalCode: values.postalCode,
        country: values.country,
      },
      emergencyContact: {
        name: values.emergencyName,
        relationship: values.emergencyRelationship,
        phone: values.emergencyPhone,
      },
    };

    // Employees editing themselves may only touch a limited set of fields
    if (isEmployeeRole && isSelf) {
      payload.phone = values.phone;
    } else {
      Object.assign(payload, {
        firstName: values.firstName,
        lastName: values.lastName,
        email: values.email,
        phone: values.phone,
        department: values.department,
        designation: values.designation,
        salary: values.salary,
        joiningDate: values.joiningDate,
        role: isHr && values.role === 'super_admin' ? 'hr_manager' : values.role,
        reportingManager: values.reportingManager || null,
      });
      if (!isEdit) payload.password = values.password;
    }

    if (isEdit && employee) {
      await updateMutation.mutateAsync({ id: employee._id, payload, file });
    } else {
      await createMutation.mutateAsync({ payload, file });
    }
    onSuccess();
  };

  const restricted = isEdit && isEmployeeRole && isSelf;

  return (
    <form onSubmit={handleSubmit(onSubmit)} className="space-y-5" noValidate>
      <div>
        <p className="mb-2 text-sm font-semibold text-slate-700 dark:text-slate-200">
          Profile Photo
        </p>
        <input
          type="file"
          accept="image/*"
          onChange={(e) => setFile(e.target.files?.[0] || null)}
          className="block w-full text-sm text-slate-500 file:mr-4 file:rounded-lg file:border-0 file:bg-brand-50 file:px-4 file:py-2 file:text-sm file:font-medium file:text-brand-700 hover:file:bg-brand-100 dark:file:bg-brand-900/30 dark:file:text-brand-300"
        />
      </div>

      <fieldset disabled={restricted} className="grid grid-cols-1 gap-4 sm:grid-cols-2 disabled:opacity-60">
        <div>
          <label className="label">First Name</label>
          <input className="input" {...register('firstName')} />
          {errors.firstName && <p className="field-error">{errors.firstName.message}</p>}
        </div>
        <div>
          <label className="label">Last Name</label>
          <input className="input" {...register('lastName')} />
          {errors.lastName && <p className="field-error">{errors.lastName.message}</p>}
        </div>
        <div>
          <label className="label">Email</label>
          <input className="input" type="email" {...register('email')} />
          {errors.email && <p className="field-error">{errors.email.message}</p>}
        </div>
        <div>
          <label className="label">Phone {restricted && '(editable)'}</label>
          <input className="input" disabled={false} {...register('phone')} />
          {errors.phone && <p className="field-error">{errors.phone.message}</p>}
        </div>
        <div>
          <label className="label">Department</label>
          <select className="input" {...register('department')}>
            <option value="">Select department</option>
            {departments?.map((d) => (
              <option key={d._id} value={d._id}>
                {d.name}
              </option>
            ))}
          </select>
          {errors.department && <p className="field-error">{errors.department.message}</p>}
        </div>
        <div>
          <label className="label">Designation</label>
          <input className="input" {...register('designation')} />
          {errors.designation && <p className="field-error">{errors.designation.message}</p>}
        </div>
        <div>
          <label className="label">Salary</label>
          <input className="input" type="number" step="0.01" {...register('salary')} />
          {errors.salary && <p className="field-error">{errors.salary.message}</p>}
        </div>
        <div>
          <label className="label">Joining Date</label>
          <input className="input" type="date" {...register('joiningDate')} />
          {errors.joiningDate && <p className="field-error">{errors.joiningDate.message}</p>}
        </div>
        <div>
          <label className="label">Role</label>
          <select className="input" {...register('role')}>
            <option value="employee">Employee</option>
            <option value="hr_manager">HR Manager</option>
            <option value="super_admin" disabled={isHr}>
              Super Admin
            </option>
          </select>
        </div>
        <div>
          <label className="label">Reporting Manager</label>
          <select className="input" {...register('reportingManager')}>
            <option value="">None (top of hierarchy)</option>
            {employeeList?.employees
              .filter((e) => e._id !== employee?._id)
              .map((e) => (
                <option key={e._id} value={e._id}>
                  {e.firstName} {e.lastName} ({e.employeeId})
                </option>
              ))}
          </select>
        </div>
      </fieldset>

      {!isEdit && !restricted && (
        <div>
          <label className="label">Temporary Password</label>
          <input className="input" type="password" {...register('password')} />
          {errors.password && <p className="field-error">{errors.password.message}</p>}
        </div>
      )}

      <div className="border-t border-slate-100 pt-4 dark:border-slate-700">
        <p className="mb-3 text-sm font-semibold text-slate-700 dark:text-slate-200">Address</p>
        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
          <input className="input sm:col-span-2" placeholder="Address line 1" {...register('addressLine1')} />
          <input className="input" placeholder="City" {...register('city')} />
          <input className="input" placeholder="State" {...register('state')} />
          <input className="input" placeholder="Postal code" {...register('postalCode')} />
          <input className="input" placeholder="Country" {...register('country')} />
        </div>
      </div>

      <div className="border-t border-slate-100 pt-4 dark:border-slate-700">
        <p className="mb-3 text-sm font-semibold text-slate-700 dark:text-slate-200">
          Emergency Contact
        </p>
        <div className="grid grid-cols-1 gap-4 sm:grid-cols-3">
          <input className="input" placeholder="Name" {...register('emergencyName')} />
          <input className="input" placeholder="Relationship" {...register('emergencyRelationship')} />
          <input className="input" placeholder="Phone" {...register('emergencyPhone')} />
        </div>
      </div>

      <div className="flex justify-end gap-2 pt-2">
        <button type="button" className="btn-secondary" onClick={onCancel}>
          Cancel
        </button>
        <button type="submit" className="btn-primary" disabled={isSubmitting}>
          {isSubmitting ? 'Saving...' : isEdit ? 'Save Changes' : 'Create Employee'}
        </button>
      </div>
    </form>
  );
};
