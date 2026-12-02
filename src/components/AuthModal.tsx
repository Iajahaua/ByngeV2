import React, { useEffect, useRef } from 'react';
import { createPortal } from 'react-dom';
import { AnimatePresence, motion } from 'motion/react';
import {
  Bookmark,
  CheckCircle2,
  Cloud,
  Layers,
  Loader2,
  LogOut,
  ShieldCheck,
  SlidersHorizontal,
  X,
} from 'lucide-react';
import { useAuth } from '../contexts/AuthContext';
import { ByngeLogo } from './ByngeLogo';
import { GlassButton } from './GlassButton';

interface AuthModalProps {
  open: boolean;
  onClose: () => void;
  providersCount: number;
  watchlistCount: number;
  onOpenSettings: () => void;
  onNotify: (text: string, tone?: 'neutral' | 'success' | 'error') => void;
}

const GoogleMark: React.FC<{ className?: string }> = ({ className = 'w-4 h-4' }) => (
  <svg viewBox="0 0 24 24" className={className} aria-hidden="true">
    <path
      fill="#4285F4"
      d="M23.49 12.27c0-.79-.07-1.54-.2-2.27H12v4.3h6.45a5.52 5.52 0 0 1-2.39 3.62v3h3.87c2.26-2.08 3.56-5.15 3.56-8.65z"
    />
    <path
      fill="#34A853"
      d="M12 24c3.24 0 5.95-1.07 7.93-2.9l-3.87-3a7.17 7.17 0 0 1-10.68-3.77H1.39v3.1A12 12 0 0 0 12 24z"
    />
    <path
      fill="#FBBC05"
      d="M5.38 14.33a7.2 7.2 0 0 1 0-4.66V6.57H1.39a12 12 0 0 0 0 10.86l3.99-3.1z"
    />
    <path
      fill="#EA4335"
      d="M12 4.75c1.76 0 3.34.61 4.59 1.8l3.44-3.44C17.95 1.19 15.24 0 12 0 7.31 0 3.26 2.69 1.39 6.57l3.99 3.1A7.16 7.16 0 0 1 12 4.75z"
    />
  </svg>
);

export const AuthModal: React.FC<AuthModalProps> = ({
  open,
  onClose,
  providersCount,
  watchlistCount,
  onOpenSettings,
  onNotify,
}) => {
  const {
    user,
    signingIn,
    authError,
    cloudSyncStatus,
    clearAuthError,
    signInWithGoogle,
    signOutUser,
  } = useAuth();

  const onCloseRef = useRef(onClose);
  onCloseRef.current = onClose;

  useEffect(() => {
    if (!open) return;
    clearAuthError();
  }, [open, clearAuthError]);

  useEffect(() => {
    if (!open) return;
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onCloseRef.current();
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [open]);

  const handleGoogleSignIn = async () => {
    const signedInUser = await signInWithGoogle();
    if (signedInUser) {
      onNotify(
        `Welcome, ${signedInUser.displayName?.split(' ')[0] || 'Member'} — cloud sync active.`,
        'success'
      );
      onClose();
    }
  };

  const handleSignOut = async () => {
    await signOutUser();
    onNotify('Signed out. Local device session active.', 'neutral');
    onClose();
  };

  if (typeof document === 'undefined') return null;

  return createPortal(
    <AnimatePresence>
      {open && (
        <motion.div
          role="dialog"
          aria-modal="true"
          aria-labelledby="auth-modal-title"
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          transition={{ duration: 0.18 }}
          className="fixed inset-0 z-[70] bg-[var(--bg-void)]/90 backdrop-blur-md flex items-center justify-center p-4 sm:p-6"
          onClick={(e) => {
            if (e.target === e.currentTarget) onClose();
          }}
        >
          <motion.div
            initial={{ opacity: 0, scale: 0.96, y: 12 }}
            animate={{ opacity: 1, scale: 1, y: 0 }}
            exit={{ opacity: 0, scale: 0.97, y: 8 }}
            transition={{ duration: 0.22, ease: [0.16, 1, 0.3, 1] }}
            className="relative w-full max-w-md glass-crystal rounded-3xl overflow-hidden border border-[var(--border-strong)] shadow-[0_32px_90px_-18px_rgba(0,0,0,0.9)]"
          >
            {/* Subtle top ambient sheen */}
            <div
              aria-hidden="true"
              className="pointer-events-none absolute -top-24 left-1/2 -translate-x-1/2 w-80 h-44 rounded-full bg-[var(--glass-ambient)] blur-3xl"
            />

            <button
              type="button"
              onClick={onClose}
              aria-label="Close account modal"
              className="absolute top-4 right-4 z-10 w-9 h-9 rounded-full glass-ambient hover:glass-frost border border-[var(--border-subtle)] flex items-center justify-center text-[var(--text-secondary)] hover:text-[var(--text-primary)] transition-colors cursor-pointer"
            >
              <X className="w-4 h-4" aria-hidden="true" />
            </button>

            <div className="relative p-7 sm:p-8 space-y-6">
              <div className="space-y-3">
                <ByngeLogo size="sm" />
                {user ? (
                  <div>
                    <h2
                      id="auth-modal-title"
                      className="font-display text-2xl font-bold text-[var(--text-primary)] tracking-tight"
                    >
                      Your BYNGE Account
                    </h2>
                    <p className="text-xs sm:text-sm text-[var(--text-muted)] mt-1">
                      Providers, My List, and preferences sync automatically across every device.
                    </p>
                  </div>
                ) : (
                  <div>
                    <h2
                      id="auth-modal-title"
                      className="font-display text-2xl font-bold text-[var(--text-primary)] tracking-tight"
                    >
                      Sign In to BYNGE
                    </h2>
                    <p className="text-xs sm:text-sm text-[var(--text-muted)] mt-1 leading-relaxed">
                      Sync your custom Streaming Providers, My List, and cinema preferences seamlessly across phone, tablet, and desktop.
                    </p>
                  </div>
                )}
              </div>

              {user ? (
                <div className="space-y-5">
                  {/* Profile Card */}
                  <div className="rounded-2xl bg-[var(--glass-ambient)] border border-[var(--border-default)] p-4 flex items-center gap-3.5">
                    {user.photoURL ? (
                      <img
                        src={user.photoURL}
                        alt={user.displayName || 'Profile avatar'}
                        referrerPolicy="no-referrer"
                        className="w-12 h-12 rounded-full object-cover border border-[var(--border-default)] shrink-0"
                      />
                    ) : (
                      <div className="w-12 h-12 rounded-full bg-[var(--glass-frost)] border border-[var(--border-default)] flex items-center justify-center font-display font-bold text-base text-[var(--text-primary)] shrink-0">
                        {(user.displayName || user.email || 'B').slice(0, 1).toUpperCase()}
                      </div>
                    )}
                    <div className="min-w-0 flex-1">
                      <p className="font-display text-sm font-semibold text-[var(--text-primary)] truncate">
                        {user.displayName || 'BYNGE Member'}
                      </p>
                      <p className="text-xs text-[var(--text-muted)] truncate">{user.email}</p>
                      <div className="mt-1.5 inline-flex items-center gap-1.5 text-[11px] text-[var(--text-secondary)]">
                        <CheckCircle2 className="w-3.5 h-3.5 text-[var(--text-primary)]" aria-hidden="true" />
                        <span>
                          {cloudSyncStatus === 'syncing'
                            ? 'Syncing changes...'
                            : 'Cloud Sync Active'}
                        </span>
                      </div>
                    </div>
                  </div>

                  {/* Quick Synced Stats */}
                  <div className="grid grid-cols-2 gap-3">
                    <div className="rounded-2xl bg-[var(--glass-ambient)] border border-[var(--border-subtle)] p-3.5">
                      <div className="flex items-center gap-2 text-xs text-[var(--text-muted)]">
                        <Layers className="w-3.5 h-3.5 text-[var(--text-secondary)]" aria-hidden="true" />
                        <span>Saved Providers</span>
                      </div>
                      <p className="font-mono-num text-xl font-semibold text-[var(--text-primary)] mt-1">
                        {providersCount}
                      </p>
                    </div>
                    <div className="rounded-2xl bg-[var(--glass-ambient)] border border-[var(--border-subtle)] p-3.5">
                      <div className="flex items-center gap-2 text-xs text-[var(--text-muted)]">
                        <Bookmark className="w-3.5 h-3.5 text-[var(--text-secondary)]" aria-hidden="true" />
                        <span>My List</span>
                      </div>
                      <p className="font-mono-num text-xl font-semibold text-[var(--text-primary)] mt-1">
                        {watchlistCount}
                      </p>
                    </div>
                  </div>

                  {/* Actions */}
                  <div className="flex flex-col gap-2.5 pt-1">
                    <GlassButton
                      variant="glass"
                      size="md"
                      className="w-full justify-center"
                      onClick={() => {
                        onClose();
                        onOpenSettings();
                      }}
                    >
                      <SlidersHorizontal className="w-4 h-4" aria-hidden="true" />
                      <span>Manage Synced Providers & Settings</span>
                    </GlassButton>
                    <GlassButton
                      variant="ghost"
                      size="md"
                      className="w-full justify-center text-[var(--text-secondary)] hover:text-white"
                      onClick={handleSignOut}
                    >
                      <LogOut className="w-4 h-4" aria-hidden="true" />
                      <span>Sign Out</span>
                    </GlassButton>
                  </div>
                </div>
              ) : (
                <div className="space-y-5">
                  <div className="space-y-3 rounded-2xl bg-[var(--glass-ambient)] border border-[var(--border-subtle)] p-4">
                    <div className="flex items-start gap-3">
                      <Cloud className="w-4 h-4 text-[var(--text-secondary)] shrink-0 mt-0.5" aria-hidden="true" />
                      <div className="text-xs">
                        <p className="font-medium text-[var(--text-primary)]">Cross-Device Streaming Providers</p>
                        <p className="text-[var(--text-muted)] mt-0.5">
                          Your custom hubs and enabled providers follow you on every device.
                        </p>
                      </div>
                    </div>
                    <div className="flex items-start gap-3">
                      <Bookmark className="w-4 h-4 text-[var(--text-secondary)] shrink-0 mt-0.5" aria-hidden="true" />
                      <div className="text-xs">
                        <p className="font-medium text-[var(--text-primary)]">Synced Watchlist & History</p>
                        <p className="text-[var(--text-muted)] mt-0.5">
                          Save a film on your phone and pick it up instantly on desktop.
                        </p>
                      </div>
                    </div>
                    <div className="flex items-start gap-3">
                      <ShieldCheck className="w-4 h-4 text-[var(--text-secondary)] shrink-0 mt-0.5" aria-hidden="true" />
                      <div className="text-xs">
                        <p className="font-medium text-[var(--text-primary)]">Private by Default</p>
                        <p className="text-[var(--text-muted)] mt-0.5">
                          Your account data is strictly private and accessible only when signed in.
                        </p>
                      </div>
                    </div>
                  </div>

                  {authError && (
                    <div
                      role="alert"
                      className="rounded-xl bg-red-500/10 border border-red-400/25 px-3.5 py-2.5 text-xs text-red-200"
                    >
                      {authError}
                    </div>
                  )}

                  <button
                    type="button"
                    onClick={handleGoogleSignIn}
                    disabled={signingIn}
                    className="btn btn-glass btn-lg w-full"
                  >
                    {signingIn ? (
                      <>
                        <Loader2 className="w-4 h-4 animate-spin" aria-hidden="true" />
                        <span>Connecting to Google...</span>
                      </>
                    ) : (
                      <>
                        <GoogleMark className="w-4 h-4" />
                        <span>Continue with Google</span>
                      </>
                    )}
                  </button>

                  <p className="text-[11px] text-center text-[var(--text-muted)]/80">
                    You can also continue browsing as a guest — your current device data merges automatically when you sign in.
                  </p>
                </div>
              )}
            </div>
          </motion.div>
        </motion.div>
      )}
    </AnimatePresence>,
    document.body
  );
};
