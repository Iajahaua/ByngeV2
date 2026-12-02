import React from 'react';

type GlassButtonVariant = 'primary' | 'glass' | 'ghost' | 'accent' | 'danger';
type GlassButtonSize = 'sm' | 'md' | 'lg' | 'icon';

interface GlassButtonProps extends React.ButtonHTMLAttributes<HTMLButtonElement> {
  variant?: GlassButtonVariant;
  size?: GlassButtonSize;
  active?: boolean;
}

const VARIANT_CLASSES: Record<GlassButtonVariant, string> = {
  primary:
    'bg-[var(--accent-gold)] text-[var(--bg-void)] hover:bg-[#e5b850] border-transparent font-semibold shadow-[0_4px_20px_-4px_var(--accent-gold-glow)]',
  glass:
    'glass-frost glass-sheen text-[var(--text-primary)] hover:glass-ice hover:border-[var(--border-strong)] font-medium',
  ghost:
    'bg-transparent text-[var(--text-secondary)] hover:text-[var(--text-primary)] hover:bg-[var(--glass-ambient)] border-transparent font-medium',
  accent:
    'bg-[var(--accent-cyan)] text-[var(--bg-void)] font-bold hover:bg-[#00b8e6] shadow-[0_4px_20px_-4px_var(--accent-cyan-glow)]',
  danger:
    'bg-red-500/15 text-red-200 hover:bg-red-500/25 border border-red-400/25 font-medium',
};

const SIZE_CLASSES: Record<GlassButtonSize, string> = {
  sm: 'h-9 px-3.5 text-xs gap-1.5 rounded-lg',
  md: 'h-10 px-5 text-sm gap-2 rounded-xl',
  lg: 'h-12 px-6 text-sm gap-2.5 rounded-xl',
  icon: 'h-10 w-10 p-0 rounded-xl justify-center',
};

export const GlassButton: React.FC<GlassButtonProps> = ({
  variant = 'glass',
  size = 'md',
  active = false,
  className = '',
  type = 'button',
  children,
  ...props
}) => {
  return (
    <button
      type={type}
      className={`inline-flex items-center justify-center whitespace-nowrap shrink-0 cursor-pointer transition-all duration-200 ease-out active:scale-[0.98] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--accent-primary)] disabled:opacity-45 disabled:pointer-events-none ${VARIANT_CLASSES[variant]} ${SIZE_CLASSES[size]} ${
        active ? 'border-[var(--border-gold)] bg-[var(--accent-primary-dim)] text-[var(--text-on-gold)]' : ''
      } ${className}`}
      {...props}
    >
      {children}
    </button>
  );
};
