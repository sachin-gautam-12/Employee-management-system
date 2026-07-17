import React from 'react';
import { motion } from 'framer-motion';

interface Props {
  label: string;
  value: number | string;
  icon: React.ReactNode;
  accent: string;
  index?: number;
}

export const StatCard: React.FC<Props> = ({ label, value, icon, accent, index = 0 }) => (
  <motion.div
    initial={{ opacity: 0, y: 12 }}
    animate={{ opacity: 1, y: 0 }}
    transition={{ delay: index * 0.05, duration: 0.3 }}
    className="card flex items-center gap-4 p-5"
  >
    <div className={`flex h-12 w-12 shrink-0 items-center justify-center rounded-xl ${accent}`}>
      {icon}
    </div>
    <div>
      <p className="text-sm text-slate-500 dark:text-slate-400">{label}</p>
      <p className="font-display text-2xl font-bold text-slate-900 dark:text-white">{value}</p>
    </div>
  </motion.div>
);
