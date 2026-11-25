import React from 'react';
import { cn } from '@/utils/cn';

export interface CardProps extends React.HTMLAttributes<HTMLDivElement> {
  variant?: 'default' | 'subtle' | 'outline' | 'elevated';
  hoverable?: boolean;
}

export function Card({ className, variant = 'default', hoverable = false, children, ...props }: CardProps) {
  const variants = {
    default: 'bg-white border border-slate-200/80 shadow-soft',
    subtle: 'bg-slate-50/70 border border-slate-200/60',
    outline: 'bg-transparent border border-slate-300',
    elevated: 'bg-white border border-slate-100 shadow-elevated',
  };

  return (
    <div
      className={cn(
        'rounded-xl transition-all duration-200',
        variants[variant],
        hoverable && 'hover:shadow-md hover:border-slate-300 transition-all cursor-pointer',
        className
      )}
      {...props}
    >
      {children}
    </div>
  );
}

export function CardHeader({
  className,
  children,
  ...props
}: React.HTMLAttributes<HTMLDivElement>) {
  return (
    <div className={cn('p-5 border-b border-slate-100 flex items-center justify-between', className)} {...props}>
      {children}
    </div>
  );
}

export function CardTitle({
  className,
  children,
  ...props
}: React.HTMLAttributes<HTMLHeadingElement>) {
  return (
    <h3 className={cn('font-semibold text-slate-900 tracking-tight text-base sm:text-lg', className)} {...props}>
      {children}
    </h3>
  );
}

export function CardDescription({
  className,
  children,
  ...props
}: React.HTMLAttributes<HTMLParagraphElement>) {
  return (
    <p className={cn('text-xs sm:text-sm text-slate-500 mt-1', className)} {...props}>
      {children}
    </p>
  );
}

export function CardContent({
  className,
  children,
  ...props
}: React.HTMLAttributes<HTMLDivElement>) {
  return (
    <div className={cn('p-5', className)} {...props}>
      {children}
    </div>
  );
}

export function CardFooter({
  className,
  children,
  ...props
}: React.HTMLAttributes<HTMLDivElement>) {
  return (
    <div className={cn('p-4 px-5 bg-slate-50/50 border-t border-slate-100 rounded-b-xl flex items-center justify-end gap-3', className)} {...props}>
      {children}
    </div>
  );
}
