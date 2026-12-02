import React from 'react';
import { AnimatePresence, motion } from 'motion/react';
import { X, CheckCircle, AlertCircle, Info } from 'lucide-react';

interface ToastMessage {
  id: string;
  text: string;
  tone: 'neutral' | 'success' | 'error';
}

interface ToastCinematicProps {
  toasts: ToastMessage[];
  onDismiss: (id: string) => void;
}

const toneStyles = {
  neutral: {
    borderColor: 'var(--border-cyan)',
    iconColor: 'var(--accent-cyan)',
    icon: Info,
    glow: 'var(--shadow-cyan-glow)',
  },
  success: {
    borderColor: 'var(--border-gold)',
    iconColor: 'var(--accent-gold)',
    icon: CheckCircle,
    glow: 'var(--shadow-gold-glow)',
  },
  error: {
    borderColor: 'rgba(239,68,68,0.4)',
    iconColor: '#ef4444',
    icon: AlertCircle,
    glow: '0 0 40px -10px rgba(239,68,68,0.3)',
  },
};

export const ToastCinematic: React.FC<ToastCinematicProps> = ({ toasts, onDismiss }) => {
  if (!toasts.length) return null;

  return (
    <AnimatePresence>
      {toasts.map((toast) => {
        const style = toneStyles[toast.tone];
        const Icon = style.icon;

        return (
          <motion.div
            key={toast.id}
            initial={{ opacity: 0, x: 300, scale: 0.95 }}
            animate={{ opacity: 1, x: 0, scale: 1 }}
            exit={{ opacity: 0, x: 300, scale: 0.95 }}
            transition={{ type: 'spring', stiffness: 300, damping: 25 }}
            className="fixed bottom-6 right-6 z-[80] max-w-md"
          >
            <div
              className="relative glass-crystal glass-sheen-gold p-4 rounded-xl flex items-start gap-3"
              style={{
                borderLeft: `3px solid ${style.iconColor}`,
                boxShadow: `var(--shadow-cinematic), ${style.glow}`,
              }}
              role="alert"
              aria-live="polite"
            >
              <div
                className="w-8 h-8 rounded-full flex items-center justify-center flex-shrink-0 mt-0.5"
                style={{ background: `${style.iconColor}15`, color: style.iconColor }}
              >
                <Icon className="w-5 h-5" aria-hidden="true" />
              </div>

              <div className="flex-1 min-w-0">
                <p className="text-[var(--text-primary)] text-sm leading-relaxed font-medium">
                  {toast.text}
                </p>
              </div>

              <button
                type="button"
                onClick={() => onDismiss(toast.id)}
                className="w-8 h-8 rounded-lg glass-ambient flex items-center justify-center text-[var(--text-muted)] hover:text-[var(--text-primary)] hover:glass-frost transition-all duration-200 flex-shrink-0"
                aria-label="Dismiss"
              >
                <X className="w-4 h-4" aria-hidden="true" />
              </button>
            </div>

            {/* Progress Bar */}
            <motion.div
              initial={{ width: '100%' }}
              animate={{ width: '0%' }}
              transition={{ duration: 4000, ease: 'linear' }}
              className="absolute bottom-0 left-0 h-1 rounded-bl-xl rounded-br-xl"
              style={{ background: `linear-gradient(90deg, ${style.iconColor}, ${style.iconColor}80)` }}
            />
          </motion.div>
        );
      })}
    </AnimatePresence>
  );
};