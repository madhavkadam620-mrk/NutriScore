import React from 'react';
import { AlertCircle } from 'lucide-react';
import { cn } from '../../utils/cn';

export interface DemoDataBadgeProps {
  className?: string;
  label?: string;
}

export const DemoDataBadge: React.FC<DemoDataBadgeProps> = ({
  className,
  label = 'DEMO DATA — Backend Not Connected',
}) => {
  return (
    <div
      className={cn(
        'inline-flex items-center gap-1.5 rounded-full border border-amber-300 bg-amber-50 px-2.5 py-0.5 text-2xs font-medium text-amber-800 shadow-2xs select-none',
        className
      )}
      title="This view contains synthetic demonstration data for UI/UX evaluation."
    >
      <AlertCircle className="h-3 w-3 text-amber-600 shrink-0" />
      <span>{label}</span>
    </div>
  );
};
