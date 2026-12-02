import React from 'react';
import { ChevronRight } from 'lucide-react';

interface CinematicSectionHeaderProps {
  title: string;
  subtitle?: string;
  actionLabel?: string;
  onAction?: () => void;
}

export const CinematicSectionHeader: React.FC<CinematicSectionHeaderProps> = ({
  title,
  subtitle,
  actionLabel,
  onAction,
}) => {
  return (
    <div className="container py-6 animate-slide-up">
      <div className="flex flex-col sm:flex-row sm:items-end sm:justify-between gap-4">
        <div>
          <h2 className="font-display text-2xl sm:text-3xl font-bold text-gradient-gold tracking-tight">
            {title}
          </h2>
          {subtitle && (
            <p className="text-[var(--text-secondary)] text-base mt-1 font-medium">{subtitle}</p>
          )}
        </div>
        {actionLabel && onAction && (
          <button
            type="button"
            onClick={onAction}
            className="btn btn-ghost btn-sm text-[var(--text-secondary)] hover:text-[var(--accent-gold)] flex items-center gap-2 whitespace-nowrap shrink-0"
          >
            <span>{actionLabel}</span>
            <ChevronRight className="w-4 h-4 transition-transform hover:translate-x-1" />
          </button>
        )}
      </div>
      <div className="divider-gold mt-4 w-20"></div>
    </div>
  );
};