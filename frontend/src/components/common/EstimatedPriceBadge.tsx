import React from 'react';
import { Info } from 'lucide-react';

interface EstimatedPriceBadgeProps {
  className?: string;
  shortText?: boolean;
}

export const EstimatedPriceBadge: React.FC<EstimatedPriceBadgeProps> = ({
  className = '',
  shortText = false
}) => {
  return (
    <div className={`inline-flex items-center gap-1.5 text-xs text-slate-600 bg-amber-50/80 border border-amber-200/60 rounded-md px-2.5 py-1 ${className}`}>
      <Info className="h-3.5 w-3.5 text-amber-600 shrink-0" />
      <span>
        {shortText 
          ? 'Frontend Estimated Price' 
          : 'Estimated frontend price calculation. Final invoice validated upon production check.'}
      </span>
    </div>
  );
};
