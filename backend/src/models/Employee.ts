import mongoose, { Schema, Document, Model } from 'mongoose';
import { ROLES, EMPLOYEE_STATUS, Role, EmployeeStatus } from '../config/constants';

export interface IEmergencyContact {
  name: string;
  relationship: string;
  phone: string;
}

export interface IAddress {
  line1: string;
  line2?: string;
  city: string;
  state: string;
  postalCode: string;
  country: string;
}

export interface IEmployee extends Document {
  employeeId: string;
  profileImage?: string;
  firstName: string;
  lastName: string;
  email: string;
  phone: string;
  department: mongoose.Types.ObjectId;
  designation: string;
  salary: number;
  joiningDate: Date;
  status: EmployeeStatus;
  role: Role;
  reportingManager?: mongoose.Types.ObjectId | null;
  address?: IAddress;
  emergencyContact?: IEmergencyContact;
  isDeleted: boolean;
  deletedAt?: Date | null;
  createdAt: Date;
  updatedAt: Date;
  fullName: string;
}

const emergencyContactSchema = new Schema<IEmergencyContact>(
  {
    name: { type: String, trim: true },
    relationship: { type: String, trim: true },
    phone: { type: String, trim: true },
  },
  { _id: false }
);

const addressSchema = new Schema<IAddress>(
  {
    line1: { type: String, trim: true },
    line2: { type: String, trim: true },
    city: { type: String, trim: true },
    state: { type: String, trim: true },
    postalCode: { type: String, trim: true },
    country: { type: String, trim: true },
  },
  { _id: false }
);

const employeeSchema = new Schema<IEmployee>(
  {
    employeeId: {
      type: String,
      required: true,
      unique: true,
      trim: true,
      uppercase: true,
    },
    profileImage: { type: String, default: '' },
    firstName: { type: String, required: [true, 'First name is required'], trim: true },
    lastName: { type: String, required: [true, 'Last name is required'], trim: true },
    email: {
      type: String,
      required: [true, 'Email is required'],
      unique: true,
      lowercase: true,
      trim: true,
      match: [/^[^\s@]+@[^\s@]+\.[^\s@]+$/, 'Please provide a valid email'],
    },
    phone: {
      type: String,
      required: [true, 'Phone is required'],
      match: [/^[+]?[\d\s-()]{7,20}$/, 'Please provide a valid phone number'],
    },
    department: { type: Schema.Types.ObjectId, ref: 'Department', required: true },
    designation: { type: String, required: true, trim: true },
    salary: { type: Number, required: true, min: [0, 'Salary must be positive'] },
    joiningDate: { type: Date, required: true },
    status: {
      type: String,
      enum: Object.values(EMPLOYEE_STATUS),
      default: EMPLOYEE_STATUS.ACTIVE,
    },
    role: {
      type: String,
      enum: Object.values(ROLES),
      default: ROLES.EMPLOYEE,
    },
    reportingManager: { type: Schema.Types.ObjectId, ref: 'Employee', default: null },
    address: addressSchema,
    emergencyContact: emergencyContactSchema,
    isDeleted: { type: Boolean, default: false },
    deletedAt: { type: Date, default: null },
  },
  { timestamps: true }
);

employeeSchema.virtual('fullName').get(function (this: IEmployee) {
  return `${this.firstName} ${this.lastName}`;
});

employeeSchema.set('toJSON', { virtuals: true });
employeeSchema.set('toObject', { virtuals: true });

employeeSchema.index({ firstName: 'text', lastName: 'text', email: 'text', employeeId: 'text' });
employeeSchema.index({ department: 1 });
employeeSchema.index({ status: 1 });
employeeSchema.index({ reportingManager: 1 });
employeeSchema.index({ isDeleted: 1 });

export const Employee: Model<IEmployee> = mongoose.model<IEmployee>('Employee', employeeSchema);
