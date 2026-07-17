import React from 'react';
import {
  ResponsiveContainer,
  BarChart,
  Bar,
  XAxis,
  YAxis,
  Tooltip,
  CartesianGrid,
  PieChart,
  Pie,
  Cell,
  Legend,
  LineChart,
  Line,
} from 'recharts';
import { DashboardData } from '../../types';

const COLORS = ['#4f46e5', '#0d9488', '#d97706', '#e11d48', '#6366f1', '#0ea5e9'];

const ChartPanel: React.FC<{ title: string; children: React.ReactNode }> = ({
  title,
  children,
}) => (
  <div className="card p-5">
    <h3 className="mb-4 text-sm font-semibold text-slate-700 dark:text-slate-200">{title}</h3>
    <div className="h-64 w-full">{children}</div>
  </div>
);

export const DepartmentBarChart: React.FC<{ data: DashboardData['charts']['byDepartment'] }> = ({
  data,
}) => (
  <ChartPanel title="Employees by Department">
    <ResponsiveContainer width="100%" height="100%">
      <BarChart data={data}>
        <CartesianGrid strokeDasharray="3 3" stroke="#e2e8f0" />
        <XAxis dataKey="department" tick={{ fontSize: 12 }} />
        <YAxis allowDecimals={false} tick={{ fontSize: 12 }} />
        <Tooltip />
        <Bar dataKey="count" fill="#4f46e5" radius={[6, 6, 0, 0]} />
      </BarChart>
    </ResponsiveContainer>
  </ChartPanel>
);

export const ActiveInactivePieChart: React.FC<{
  data: DashboardData['charts']['activeVsInactive'];
}> = ({ data }) => (
  <ChartPanel title="Active vs Inactive">
    <ResponsiveContainer width="100%" height="100%">
      <PieChart>
        <Pie data={data} dataKey="count" nameKey="status" innerRadius={55} outerRadius={85} paddingAngle={3}>
          {data.map((_, index) => (
            <Cell key={index} fill={index === 0 ? '#0d9488' : '#e11d48'} />
          ))}
        </Pie>
        <Legend />
        <Tooltip />
      </PieChart>
    </ResponsiveContainer>
  </ChartPanel>
);

export const JoiningTrendChart: React.FC<{
  data: DashboardData['charts']['monthlyJoiningTrend'];
}> = ({ data }) => (
  <ChartPanel title="Monthly Joining Trend">
    <ResponsiveContainer width="100%" height="100%">
      <LineChart data={data}>
        <CartesianGrid strokeDasharray="3 3" stroke="#e2e8f0" />
        <XAxis dataKey="month" tick={{ fontSize: 12 }} />
        <YAxis allowDecimals={false} tick={{ fontSize: 12 }} />
        <Tooltip />
        <Line type="monotone" dataKey="count" stroke="#4f46e5" strokeWidth={2} dot={{ r: 3 }} />
      </LineChart>
    </ResponsiveContainer>
  </ChartPanel>
);

export const RoleBarChart: React.FC<{ data: DashboardData['charts']['byRole'] }> = ({ data }) => (
  <ChartPanel title="Employees per Role">
    <ResponsiveContainer width="100%" height="100%">
      <BarChart data={data} layout="vertical">
        <CartesianGrid strokeDasharray="3 3" stroke="#e2e8f0" />
        <XAxis type="number" allowDecimals={false} tick={{ fontSize: 12 }} />
        <YAxis type="category" dataKey="role" width={100} tick={{ fontSize: 12 }} />
        <Tooltip />
        <Bar dataKey="count" radius={[0, 6, 6, 0]}>
          {data.map((_, index) => (
            <Cell key={index} fill={COLORS[index % COLORS.length]} />
          ))}
        </Bar>
      </BarChart>
    </ResponsiveContainer>
  </ChartPanel>
);
