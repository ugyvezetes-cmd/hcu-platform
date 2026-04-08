import { ReactNode } from 'react';
import { cn } from '@/lib/utils';

interface BadgeProps {
  children: ReactNode;
  variant?: 'primary' | 'secondary' | 'success' | 'warning' | 'error' | 'info' | 'custom';
  className?: string;
  color?: string;
}

export const Badge = ({
  children,
  variant = 'primary',
  className,
  color,
}: BadgeProps) => {
  const variantClasses = {
    primary: 'bg-blue-100 text-blue-800',
    secondary: 'bg-gray-100 text-gray-800',
    success: 'bg-green-100 text-green-800',
    warning: 'bg-yellow-100 text-yellow-800',
    error: 'bg-red-100 text-red-800',
    info: 'bg-cyan-100 text-cyan-800',
    custom: color || 'bg-gray-100 text-gray-800',
  };

  return (
    <span
      className={cn(
        'inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium whitespace-nowrap',
        variantClasses[variant],
        className
      )}
    >
      {children}
    </span>
  );
};

interface StatusBadgeProps {
  status: string;
  label: string;
  color: string;
}

export const StatusBadge = ({ status, label, color }: StatusBadgeProps) => (
  <Badge className={`${color} whitespace-nowrap`} variant="custom">
    {label}
  </Badge>
);
