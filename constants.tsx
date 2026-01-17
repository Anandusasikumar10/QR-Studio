
import React from 'react';

export const COLORS = {
  primary: '#3b82f6',
  secondary: '#10b981',
  danger: '#ef4444',
  warning: '#f59e0b',
  neutral: '#64748b',
};

export const QR_LEVELS = [
  { value: 'L', label: 'Low (7%)' },
  { value: 'M', label: 'Medium (15%)' },
  { value: 'Q', label: 'Quartile (25%)' },
  { value: 'H', label: 'High (30%)' },
];

export const APP_THEME = {
  gradient: 'bg-gradient-to-br from-blue-600 to-indigo-700',
  buttonPrimary: 'bg-blue-600 hover:bg-blue-700 text-white transition-all',
  buttonSecondary: 'bg-white border border-slate-200 hover:border-blue-300 text-slate-700 transition-all',
  card: 'bg-white rounded-2xl shadow-sm border border-slate-100',
};
