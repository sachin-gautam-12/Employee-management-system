import dotenv from 'dotenv';
dotenv.config();

import { connectDB, disconnectDB } from './config/db';
import { Department } from './models/Department';
import { Employee } from './models/Employee';
import { User } from './models/User';
import { ROLES, EMPLOYEE_STATUS } from './config/constants';

const run = async () => {
  await connectDB();
  // eslint-disable-next-line no-console
  console.log('Seeding database...');

  await Promise.all([
    Department.deleteMany({}),
    Employee.deleteMany({}),
    User.deleteMany({}),
  ]);

  const departments = await Department.insertMany([
    { name: 'Executive', code: 'EXE', description: 'Company leadership' },
    { name: 'Human Resources', code: 'HR', description: 'People operations' },
    { name: 'Engineering', code: 'ENG', description: 'Product & platform engineering' },
    { name: 'Sales', code: 'SAL', description: 'Revenue & partnerships' },
    { name: 'Marketing', code: 'MKT', description: 'Brand & growth' },
  ]);

  const [exec, hr, eng, sales, marketing] = departments;

  // 1. CEO / Super Admin
  const ceo = await Employee.create({
    employeeId: 'EMP0001',
    firstName: 'Alexandra',
    lastName: 'Reed',
    email: process.env.SEED_SUPERADMIN_EMAIL || 'admin@ems.com',
    phone: '+1-202-555-0101',
    department: exec._id,
    designation: 'Chief Executive Officer',
    salary: 250000,
    joiningDate: new Date('2018-01-15'),
    status: EMPLOYEE_STATUS.ACTIVE,
    role: ROLES.SUPER_ADMIN,
    reportingManager: null,
  });

  await User.create({
    email: ceo.email,
    password: process.env.SEED_SUPERADMIN_PASSWORD || 'Admin@12345',
    role: ROLES.SUPER_ADMIN,
    employee: ceo._id,
  });

  // 2. HR Head reporting to CEO
  const hrHead = await Employee.create({
    employeeId: 'EMP0002',
    firstName: 'Priya',
    lastName: 'Nair',
    email: 'priya.nair@ems.com',
    phone: '+1-202-555-0102',
    department: hr._id,
    designation: 'HR Head',
    salary: 145000,
    joiningDate: new Date('2019-03-01'),
    status: EMPLOYEE_STATUS.ACTIVE,
    role: ROLES.HR_MANAGER,
    reportingManager: ceo._id,
  });
  await User.create({
    email: hrHead.email,
    password: 'Hr@12345678',
    role: ROLES.HR_MANAGER,
    employee: hrHead._id,
  });

  // 3. Engineering Director reporting to CEO
  const engDirector = await Employee.create({
    employeeId: 'EMP0003',
    firstName: 'Marcus',
    lastName: 'Chen',
    email: 'marcus.chen@ems.com',
    phone: '+1-202-555-0103',
    department: eng._id,
    designation: 'Director of Engineering',
    salary: 190000,
    joiningDate: new Date('2019-06-10'),
    status: EMPLOYEE_STATUS.ACTIVE,
    role: ROLES.EMPLOYEE,
    reportingManager: ceo._id,
  });
  await User.create({
    email: engDirector.email,
    password: 'Employee@123',
    role: ROLES.EMPLOYEE,
    employee: engDirector._id,
  });

  // 4. Engineering Manager reporting to Director
  const engManager = await Employee.create({
    employeeId: 'EMP0004',
    firstName: 'Sofia',
    lastName: 'Alvarez',
    email: 'sofia.alvarez@ems.com',
    phone: '+1-202-555-0104',
    department: eng._id,
    designation: 'Engineering Manager',
    salary: 155000,
    joiningDate: new Date('2020-02-20'),
    status: EMPLOYEE_STATUS.ACTIVE,
    role: ROLES.EMPLOYEE,
    reportingManager: engDirector._id,
  });
  await User.create({
    email: engManager.email,
    password: 'Employee@123',
    role: ROLES.EMPLOYEE,
    employee: engManager._id,
  });

  // 5-8: Individual contributors
  const icData = [
    { first: 'Liam', last: 'Walsh', dept: eng._id, title: 'Senior Software Engineer', salary: 128000, mgr: engManager._id, email: 'liam.walsh@ems.com' },
    { first: 'Nina', last: 'Petrova', dept: eng._id, title: 'Software Engineer', salary: 105000, mgr: engManager._id, email: 'nina.petrova@ems.com' },
    { first: 'Omar', last: 'Farouk', dept: sales._id, title: 'Sales Executive', salary: 92000, mgr: ceo._id, email: 'omar.farouk@ems.com' },
    { first: 'Grace', last: 'Kim', dept: marketing._id, title: 'Marketing Specialist', salary: 88000, mgr: ceo._id, email: 'grace.kim@ems.com' },
  ];

  let counter = 5;
  for (const ic of icData) {
    const emp = await Employee.create({
      employeeId: `EMP${String(counter).padStart(4, '0')}`,
      firstName: ic.first,
      lastName: ic.last,
      email: ic.email,
      phone: `+1-202-555-01${counter.toString().padStart(2, '0')}`,
      department: ic.dept,
      designation: ic.title,
      salary: ic.salary,
      joiningDate: new Date(2021, counter % 12, 10),
      status: counter % 5 === 0 ? EMPLOYEE_STATUS.INACTIVE : EMPLOYEE_STATUS.ACTIVE,
      role: ROLES.EMPLOYEE,
      reportingManager: ic.mgr,
    });
    await User.create({
      email: emp.email,
      password: 'Employee@123',
      role: ROLES.EMPLOYEE,
      employee: emp._id,
    });
    counter += 1;
  }

  // eslint-disable-next-line no-console
  console.log('Seed complete.');
  // eslint-disable-next-line no-console
  console.log(`Super Admin login -> email: ${ceo.email} | password: ${process.env.SEED_SUPERADMIN_PASSWORD || 'Admin@12345'}`);
  // eslint-disable-next-line no-console
  console.log(`HR Manager login  -> email: ${hrHead.email} | password: Hr@12345678`);
  // eslint-disable-next-line no-console
  console.log('Employee logins   -> password: Employee@123 (see emails above)');

  await disconnectDB();
  process.exit(0);
};

run().catch((err) => {
  // eslint-disable-next-line no-console
  console.error('Seeding failed:', err);
  process.exit(1);
});
