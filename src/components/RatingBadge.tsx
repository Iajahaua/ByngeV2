import React from 'react';
import { Star } from 'lucide-react';
import { formatRating } from '../utils/catalogLogic';

interface RatingBadgeProps {
  rating?: number | null;
  size?: 'sm' | 'md';
  className?: string;
}

export const RatingBadge: React.FC<RatingBadgeProps> = ({ rating, size = 'sm', className = '' }) => {
  const formatted = formatRating(rating);
  return (
    <span
      className={`inline-flex items-center gap-1 font-mono-num text-[var(--text-on-gold)] whitespace-nowrap shrink-0 rating-badge ${className}`}
      aria-label={`Rated ${formatted} out of 10`}
    >
      <Star
        className={`${size === 'md' ? 'w-3.5 h-3.5' : 'w-3 h-3'} shrink-0`}
        aria-hidden="true"
      />
      <span>{formatted}</span>
    </span>
  );
};
