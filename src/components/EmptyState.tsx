import React from 'react';
import { GlassButton } from './GlassButton';

interface EmptyStateProps {
  icon: React.ReactNode;
  title: string;
  description: string;
  actionLabel?: string;
  onAction?: () => void;
}

export const EmptyState: React.FC<EmptyStateProps> = ({
  icon,
  title,
  description,
  actionLabel,
  onAction,
}) => {
  return (
    <div className="glass-surface rounded-2xl px-8 py-14 text-center max-w-xl mx-auto my-8">
      <div className="w-12 h-12 rounded-xl bg-white/[0.06] border border-white/[0.1] flex items-center justify-center mx-auto mb-5 text-[#C7CDD6]">
        {icon}
      </div>
      <h3 className="font-display text-xl font-semibold text-[#F1F3F6] tracking-tight mb-2">
        {title}
      </h3>
      <p className="text-sm text-[#9199A6] leading-relaxed max-w-md mx-auto mb-6">
        {description}
      </p>
      {actionLabel && onAction && (
        <GlassButton variant="primary" onClick={onAction}>
          {actionLabel}
        </GlassButton>
      )}
    </div>
  );
};
