import React from 'react';
import { cn } from '@/utils/cn';

export interface BadgeProps extends React.HTMLAttributes<HTMLSpanElement> {
  variant?: 'default' | 'brand' | 'success' | 'warning' | 'danger' | 'info' | 'outline' | 'nutriA' | 'nutriB' | 'nutriC' | 'nutriD' | 'nutriE';
  size?: 'sm' | 'md' | 'lg';
}

export function Badge({
  className,
  variant = 'default',
  size = 'md',
  children,
  ...props
}: BadgeProps) {
  const variants = {
    default: 'bg-slate-100 text-slate-700 border-slate-200',
    brand: 'bg-brand-100 text-brand-900 border-brand-200 font-semibold',
    success: 'bg-brand-100 text-brand-900 border-brand-200',
    warning: 'bg-amber-100 text-amber-900 border-amber-200',
    danger: 'bg-rose-100 text-rose-900 border-rose-200',
    info: 'bg-sky-100 text-sky-900 border-sky-200',
    outline: 'bg-transparent text-slate-700 border-slate-300',
    nutriA: 'bg-[#15803d] text-white border-transparent font-bold',
    nutriB: 'bg-[#65a30d] text-white border-transparent font-bold',
    nutriC: 'bg-[#eab308] text-slate-900 border-transparent font-bold',
    nutriD: 'bg-[#ea580c] text-white border-transparent font-bold',
    nutriE: 'bg-[#dc2626] text-white border-transparent font-bold',
  };

  const sizes = {
    sm: 'text-[11px] px-2 py-0.5 rounded-md font-medium',
    md: 'text-xs px-2.5 py-1 rounded-md font-medium',
    lg: 'text-sm px-3 py-1.5 rounded-lg font-semibold',
  };

  return (
    <span
      className={cn(
        'inline-flex items-center justify-center border transition-colors select-none tracking-wide',
        variants[variant],
        sizes[size],
        className
      )}
      {...props}
    >
      {children}
    </span>
  );
}
