import React from 'react';
import { AnimatePresence, motion } from 'motion/react';
import { Check, Info, X } from 'lucide-react';

export interface ToastMessage {
  id: string;
  text: string;
  tone?: 'neutral' | 'success' | 'error';
}

interface ToastNotificationProps {
  toasts: ToastMessage[];
  onDismiss: (id: string) => void;
}

export const ToastNotification: React.FC<ToastNotificationProps> = ({ toasts, onDismiss }) => {
  return (
    <div
      aria-live="polite"
      className="fixed bottom-20 md:bottom-6 right-4 md:right-6 z-50 flex flex-col gap-2.5 max-w-sm w-[calc(100vw-2rem)] pointer-events-none"
    >
      <AnimatePresence>
        {toasts.map((toast) => (
          <motion.div
            key={toast.id}
            initial={{ opacity: 0, y: 14, scale: 0.96 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: 8, scale: 0.96 }}
            transition={{ duration: 0.2, ease: [0.16, 1, 0.3, 1] }}
            className="pointer-events-auto glass-elevated rounded-xl px-4 py-3 flex items-center justify-between gap-3 text-sm text-[#F1F3F6]"
          >
            <span className="inline-flex items-center gap-2.5 min-w-0">
              {toast.tone === 'success' ? (
                <Check className="w-4 h-4 text-[#E2E6ED] shrink-0" aria-hidden="true" />
              ) : (
                <Info className="w-4 h-4 text-[#9199A6] shrink-0" aria-hidden="true" />
              )}
              <span className="truncate">{toast.text}</span>
            </span>
            <button
              type="button"
              onClick={() => onDismiss(toast.id)}
              aria-label="Dismiss notification"
              className="text-[#9199A6] hover:text-white transition-colors p-1 cursor-pointer"
            >
              <X className="w-3.5 h-3.5" aria-hidden="true" />
            </button>
          </motion.div>
        ))}
      </AnimatePresence>
    </div>
  );
};
