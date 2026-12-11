import React from 'react';
import { clsx } from 'clsx';
import { twMerge } from 'tailwind-merge';
import { Priority, ProximityBand, TaskStatus } from '../../types';

export interface BadgeProps extends React.HTMLAttributes<HTMLSpanElement> {
  variant?: 'default' | 'success' | 'warning' | 'danger' | 'info' | 'neon' | 'purple';
  size?: 'sm' | 'md';
}

export const Badge: React.FC<BadgeProps> = ({
  children,
  className,
  variant = 'default',
  size = 'md',
  ...props
}) => {
  const base = 'inline-flex items-center font-medium rounded-full';
  
  const variants = {
    default: 'bg-slate-800 text-slate-300 border border-slate-700',
    success: 'bg-emerald-500/10 text-emerald-400 border border-emerald-500/30',
    neon: 'bg-emerald-500/20 text-emerald-300 border border-emerald-400/50 shadow-neon-sm',
    warning: 'bg-amber-500/10 text-amber-300 border border-amber-500/30',
    danger: 'bg-rose-500/10 text-rose-300 border border-rose-500/30',
    info: 'bg-sky-500/10 text-sky-300 border border-sky-500/30',
    purple: 'bg-purple-500/10 text-purple-300 border border-purple-500/30',
  };

  const sizes = {
    sm: 'px-2 py-0.5 text-xs gap-1',
    md: 'px-2.5 py-1 text-xs gap-1.5',
  };

  return (
    <span className={twMerge(clsx(base, variants[variant], sizes[size], className))} {...props}>
      {children}
    </span>
  );
};

export const PriorityBadge: React.FC<{ priority: Priority }> = ({ priority }) => {
  switch (priority) {
    case 'HIGH':
      return <Badge variant="danger">🔴 High</Badge>;
    case 'NORMAL':
      return <Badge variant="warning">🟡 Normal</Badge>;
    case 'LOW':
      return <Badge variant="default">⚪ Low</Badge>;
  }
};

export const ProximityBadge: React.FC<{ band?: ProximityBand; distanceMeters?: number }> = ({ band, distanceMeters }) => {
  const distText = distanceMeters !== undefined ? `${Math.round(distanceMeters)}m` : '';

  switch (band) {
    case 'active':
      return (
        <Badge variant="neon" className="animate-pulse">
          <span className="w-1.5 h-1.5 rounded-full bg-emerald-400 animate-ping mr-1" />
          Active {distText}
        </Badge>
      );
    case 'nearby':
      return (
        <Badge variant="success">
          <span className="w-1.5 h-1.5 rounded-full bg-emerald-400 mr-1" />
          Nearby {distText}
        </Badge>
      );
    case 'approaching':
      return (
        <Badge variant="warning">
          <span className="w-1.5 h-1.5 rounded-full bg-amber-400 mr-1" />
          Approaching {distText}
        </Badge>
      );
    default:
      return (
        <Badge variant="default">
          <span className="w-1.5 h-1.5 rounded-full bg-slate-500 mr-1" />
          Far {distText}
        </Badge>
      );
  }
};

export const StatusBadge: React.FC<{ status: TaskStatus }> = ({ status }) => {
  switch (status) {
    case 'COMPLETED':
      return <Badge variant="success">✓ Completed</Badge>;
    case 'ACTIVE':
      return <Badge variant="neon">● Active</Badge>;
    case 'TODO':
      return <Badge variant="default">○ To Do</Badge>;
    case 'EXPIRED':
      return <Badge variant="danger">✕ Expired</Badge>;
  }
};
