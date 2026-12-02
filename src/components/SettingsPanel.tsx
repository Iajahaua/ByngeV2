import React, { useEffect, useRef, useState } from 'react';
import { AnimatePresence, motion } from 'motion/react';
import {
  CheckCircle2,
  AlertCircle,
  Cloud,
  CloudOff,
  Database,
  ExternalLink,
  Eye,
  EyeOff,
  KeyRound,
  Layers,
  Lock,
  LogIn,
  LogOut,
  Palette,
  Plus,
  RefreshCw,
  RotateCcw,
  ShieldCheck,
  SlidersHorizontal,
  Terminal,
  Trash2,
  Unlock,
  UserCheck,
  XCircle,
  Sun,
  Moon,
  Monitor,
  Droplets,
  Gem,
  Zap,
} from 'lucide-react';
import type {
  AppearanceSettings,
  GlassIntensity,
  PosterDensity,
  SilverAccent,
  StreamingProvider,
  TmdbStatusResponse,
} from '../types/media';
import { useAuth } from '../contexts/AuthContext';
import { firebaseAppMeta, getFirestoreConnectionState } from '../firebase';
import { clearServerCache, fetchTmdbStatus } from '../services/api';
import {
  DEFAULT_PROVIDERS,
  createCustomProvider,
  validateExternalUrl,
} from '../utils/catalogLogic';
import { GlassButton } from './GlassButton';
import { ProviderCard, resolveProviderLogoSrc } from './ProviderCard';

interface SettingsPanelProps {
  appearance: AppearanceSettings;
  onUpdateAppearance: (next: AppearanceSettings) => void;
  providers: StreamingProvider[];
  onUpdateProviders: (next: StreamingProvider[]) => void;
  watchlistCount: number;
  searchHistoryCount: number;
  recentlyViewedCount: number;
  onClearWatchlist: () => void;
  onClearSearchHistory: () => void;
  onClearRecentlyViewed: () => void;
  onResetAll: () => void;
  onRefreshCatalog?: () => void;
  onOpenAuth: () => void;
  onNotify: (text: string, tone?: 'neutral' | 'success' | 'error') => void;
}

type ConfirmAction =
  | null
  | {
      title: string;
      message: string;
      confirmLabel: string;
      onConfirm: () => void;
    };

const DEV_MODE_PASSCODE = 'skye';

const GLASS_INTENSITY_OPTIONS: Array<{ value: GlassIntensity; label: string; description: string; icon: React.ComponentType<{ className?: string }> }> = [
  { value: 'subtle', label: 'Subtle', description: 'Barely there, maximum content focus', icon: Sun },
  { value: 'balanced', label: 'Balanced', description: 'Perfect blend of glass & readability', icon: Monitor },
  { value: 'deep', label: 'Deep', description: 'Rich glass with strong depth', icon: Droplets },
  { value: 'crystal', label: 'Crystal', description: 'Maximum glass, premium feel', icon: Gem },
];

const ACCENT_OPTIONS: Array<{ value: SilverAccent; label: string; description: string; color: string; icon: React.ComponentType<{ className?: string }> }> = [
  { value: 'gold', label: 'Cinematic Gold', description: 'Warm premium accent', color: 'linear-gradient(135deg, #d4a843, #c4953a)', icon: Gem },
  { value: 'cyan', label: 'Electric Cyan', description: 'Modern tech aesthetic', color: 'linear-gradient(135deg, #00d4ff, #00b8e6)', icon: Zap },
  { value: 'silver', label: 'Platinum Silver', description: 'Clean monochrome elegance', color: 'linear-gradient(135deg, #d6dce8, #a8b3c7)', icon: Monitor },
];

const THEME_OPTIONS: Array<{ value: 'cinematic' | 'tech' | 'mono'; label: string; description: string; icon: React.ComponentType<{ className?: string }> }> = [
  { value: 'cinematic', label: 'Cinematic', description: 'Theatrical gold accents', icon: Gem },
  { value: 'tech', label: 'Tech', description: 'Modern cyan accents', icon: Zap },
  { value: 'mono', label: 'Monochrome', description: 'Pure silver elegance', icon: Monitor },
];

const POSTER_DENSITY_OPTIONS: Array<{ value: PosterDensity; label: string; description: string }> = [
  { value: 'comfortable', label: 'Comfortable', description: 'Spacious, cinematic browsing' },
  { value: 'compact', label: 'Compact', description: 'More content per row' },
  { value: 'cinematic', label: 'Cinematic', description: 'Ultra-wide, immersive' },
];

export const SettingsPanel: React.FC<SettingsPanelProps> = ({
  appearance,
  onUpdateAppearance,
  providers,
  onUpdateProviders,
  watchlistCount,
  searchHistoryCount,
  recentlyViewedCount,
  onClearWatchlist,
  onClearSearchHistory,
  onClearRecentlyViewed,
  onResetAll,
  onRefreshCatalog,
  onOpenAuth,
  onNotify,
}) => {
  const { user, cloudSyncStatus, devMode, setDevMode, clearServerCache: clearServerCacheAuth } = useAuth();
  const [confirmAction, setConfirmAction] = useState<ConfirmAction>(null);
  const [devModeInput, setDevModeInput] = useState('');
  const [tmdbStatus, setTmdbStatus] = useState<TmdbStatusResponse | null>(null);
  const [checkingTmdb, setCheckingTmdb] = useState(false);
  const [newProviderUrl, setNewProviderUrl] = useState('');
  const [newProviderName, setNewProviderName] = useState('');
  const [showCustomProviderForm, setShowCustomProviderForm] = useState(false);
  const [connectingProvider, setConnectingProvider] = useState<string | null>(null);

  const requestConfirm = (action: ConfirmAction) => setConfirmAction(action);

  const handleUpdateAppearance = (key: keyof AppearanceSettings, value: unknown) => {
    onUpdateAppearance({ ...appearance, [key]: value });
  };

  const handleProviderToggle = (providerId: string, enabled: boolean) => {
    const next = providers.map((p) =>
      p.id === providerId ? { ...p, enabled } : p
    );
    onUpdateProviders(next);
  };

  const handleProviderRegionChange = (providerId: string, region: string) => {
    const next = providers.map((p) =>
      p.id === providerId ? { ...p, region } : p
    );
    onUpdateProviders(next);
  };

  const handleAddCustomProvider = () => {
    if (!newProviderUrl.trim() || !newProviderName.trim()) return;
    if (!validateExternalUrl(newProviderUrl)) {
      onNotify('Invalid URL. Must be a valid HTTP/HTTPS URL.', 'error');
      return;
    }
    const provider = createCustomProvider(newProviderName.trim(), newProviderUrl.trim());
    onUpdateProviders([...providers, provider]);
    onNotify(`Added custom provider "${provider.name}"`, 'success');
    setNewProviderUrl('');
    setNewProviderName('');
    setShowCustomProviderForm(false);
  };

  const handleRemoveProvider = (providerId: string) => {
    const provider = providers.find((p) => p.id === providerId);
    if (!provider) return;
    if (DEFAULT_PROVIDERS.some((p) => p.id === providerId)) {
      onNotify('Default providers cannot be removed.', 'error');
      return;
    }
    onUpdateProviders(providers.filter((p) => p.id !== providerId));
    onNotify(`Removed "${provider.name}"`, 'success');
  };

  const handleClearCache = async () => {
    await clearServerCache();
    onNotify('Server cache cleared', 'success');
  };

  const handleCheckTmdb = async () => {
    setCheckingTmdb(true);
    try {
      const status = await fetchTmdbStatus();
      setTmdbStatus(status);
      onNotify(status.healthy ? 'TMDB API healthy' : `TMDB issues: ${status.errors.join(', ')}`, status.healthy ? 'success' : 'error');
    } catch {
      onNotify('Failed to check TMDB status', 'error');
    } finally {
      setCheckingTmdb(false);
    }
  };

  const handleDevModeToggle = () => {
    if (devMode) {
      setDevMode(false);
      onNotify('Dev mode disabled', 'neutral');
    } else if (devModeInput === DEV_MODE_PASSCODE) {
      setDevMode(true);
      setDevModeInput('');
      onNotify('Dev mode enabled', 'success');
    } else {
      onNotify('Invalid passcode', 'error');
    }
  };

  const firestoreState = getFirestoreConnectionState();

  const OptionCard = ({ children, selected, onClick, className = '' }: {
    children: React.ReactNode;
    selected: boolean;
    onClick: () => void;
    className?: string;
  }) => (
    <button
      type="button"
      onClick={onClick}
      className={`relative group w-full p-5 rounded-xl transition-all duration-300 ease-out-cubic focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--accent-primary)] ${
        selected
          ? 'glass-ice border-[var(--border-gold)] bg-[var(--accent-primary-dim)]'
          : 'glass-frost border-[var(--border-subtle)] hover:glass-ice hover:border-[var(--border-default)]'
      } ${className}`}
    >
      <motion.div
        initial={false}
        animate={{ scale: selected ? 1 : 1 }}
        className="absolute inset-0 rounded-xl bg-gradient-to-br from-[var(--accent-primary)]/10 to-transparent opacity-0 group-hover:opacity-100 transition-opacity duration-300 pointer-events-none"
      />
      <div className="relative z-10">{children}</div>
      {selected && (
        <motion.div
          initial={{ scale: 0, rotate: -45 }}
          animate={{ scale: 1, rotate: 0 }}
          transition={{ type: 'spring', stiffness: 300, damping: 20 }}
          className="absolute -top-2 -right-2 w-6 h-6 rounded-full flex items-center justify-center"
          style={{ background: 'var(--accent-primary)', color: 'var(--text-on-gold)' }}
        >
          <CheckCircle2 className="w-4 h-4" />
        </motion.div>
      )}
    </button>
  );

  return (
    <div className="container py-8 lg:py-12 animate-slide-up">
      {/* Header */}
      <div className="mb-10">
        <h1 className="font-display text-3xl lg:text-4xl font-bold text-gradient-gold tracking-tight">
          Settings
        </h1>
        <p className="text-[var(--text-secondary)] mt-2">Customize your BYNGE experience</p>
      </div>

      <div className="space-y-8">
        {/* Appearance Section */}
        <section className="glass-frost border border-[var(--border-subtle)] rounded-2xl p-6 lg:p-8">
          <div className="flex items-center gap-3 mb-6">
            <div className="w-10 h-10 rounded-lg glass-ambient flex items-center justify-center text-[var(--accent-gold)]">
              <Palette className="w-5 h-5" />
            </div>
            <div>
              <h2 className="font-display text-xl font-bold text-[var(--text-primary)]">Appearance</h2>
              <p className="text-[var(--text-muted)] text-sm">Theme, glass intensity & accents</p>
            </div>
          </div>

          <div className="space-y-6">
            {/* Theme */}
            <div>
              <label className="block text-sm font-medium text-[var(--text-secondary)] mb-3">Theme Style</label>
              <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                {THEME_OPTIONS.map((opt) => {
                  const Icon = opt.icon;
                  const selected = appearance.theme === opt.value;
                  return (
                    <OptionCard key={opt.value} selected={selected} onClick={() => handleUpdateAppearance('theme', opt.value)}>
                      <div className="flex items-center gap-3">
                        <div className="w-10 h-10 rounded-lg flex items-center justify-center"
                          style={{ background: selected ? 'var(--accent-primary)' : 'var(--glass-ambient)', color: selected ? 'var(--text-on-gold)' : 'var(--text-secondary)' }}>
                          <Icon className="w-5 h-5" />
                        </div>
                        <div>
                          <p className="font-semibold text-[var(--text-primary)]">{opt.label}</p>
                          <p className="text-[var(--text-muted)] text-xs">{opt.description}</p>
                        </div>
                      </div>
                    </OptionCard>
                  );
                })}
              </div>
            </div>

            {/* Glass Intensity */}
            <div>
              <label className="block text-sm font-medium text-[var(--text-secondary)] mb-3">Glass Intensity</label>
              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3">
                {GLASS_INTENSITY_OPTIONS.map((opt) => {
                  const Icon = opt.icon;
                  const selected = appearance.glassIntensity === opt.value;
                  return (
                    <OptionCard key={opt.value} selected={selected} onClick={() => handleUpdateAppearance('glassIntensity', opt.value)}>
                      <div className="flex items-center gap-3">
                        <div className="w-10 h-10 rounded-lg flex items-center justify-center"
                          style={{ background: selected ? 'var(--accent-primary)' : 'var(--glass-ambient)', color: selected ? 'var(--text-on-gold)' : 'var(--text-secondary)' }}>
                          <Icon className="w-5 h-5" />
                        </div>
                        <div>
                          <p className="font-semibold text-[var(--text-primary)]">{opt.label}</p>
                          <p className="text-[var(--text-muted)] text-xs">{opt.description}</p>
                        </div>
                      </div>
                    </OptionCard>
                  );
                })}
              </div>
            </div>

            {/* Accent Color */}
            <div>
              <label className="block text-sm font-medium text-[var(--text-secondary)] mb-3">Accent Color</label>
              <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                {ACCENT_OPTIONS.map((opt) => {
                  const Icon = opt.icon;
                  const selected = appearance.accent === opt.value;
                  return (
                    <OptionCard key={opt.value} selected={selected} onClick={() => handleUpdateAppearance('accent', opt.value)}>
                      <div className="flex items-center gap-3">
                        <div className="w-10 h-10 rounded-lg flex items-center justify-center"
                          style={{ background: opt.color, color: 'var(--bg-void)' }}>
                          <Icon className="w-5 h-5" />
                        </div>
                        <div>
                          <p className="font-semibold text-[var(--text-primary)]">{opt.label}</p>
                          <p className="text-[var(--text-muted)] text-xs">{opt.description}</p>
                        </div>
                      </div>
                    </OptionCard>
                  );
                })}
              </div>
            </div>

            {/* Poster Density */}
            <div>
              <label className="block text-sm font-medium text-[var(--text-secondary)] mb-3">Poster Density</label>
              <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                {POSTER_DENSITY_OPTIONS.map((opt) => {
                  const selected = appearance.posterDensity === opt.value;
                  return (
                    <OptionCard key={opt.value} selected={selected} onClick={() => handleUpdateAppearance('posterDensity', opt.value)}>
                      <div className="flex items-center gap-3">
                        <div className="w-10 h-10 rounded-lg glass-ambient flex items-center justify-center text-[var(--text-secondary)]">
                          <Layers className="w-5 h-5" />
                        </div>
                        <div>
                          <p className="font-semibold text-[var(--text-primary)]">{opt.label}</p>
                          <p className="text-[var(--text-muted)] text-xs">{opt.description}</p>
                        </div>
                      </div>
                    </OptionCard>
                  );
                })}
              </div>
            </div>

            {/* Toggles */}
            <div className="border-t border-[var(--border-subtle)] pt-4">
              <label className="flex items-center justify-between cursor-pointer">
                <div>
                  <p className="font-medium text-[var(--text-primary)]">Hero Auto-Rotate</p>
                  <p className="text-[var(--text-muted)] text-sm">Automatically cycle featured titles</p>
                </div>
                <button
                  type="button"
                  role="switch"
                  aria-checked={appearance.heroAutoRotate}
                  onClick={() => handleUpdateAppearance('heroAutoRotate', !appearance.heroAutoRotate)}
                  className={`relative w-12 h-7 rounded-full transition-all duration-300 flex items-center p-1 ${
                    appearance.heroAutoRotate ? 'bg-[var(--accent-gold)]' : 'bg-[var(--glass-ambient)]'
                  }`}
                >
                  <span className={`w-5 h-5 rounded-full bg-white transition-transform duration-300 ${
                    appearance.heroAutoRotate ? 'translate-x-5' : 'translate-x-0'
                  }`} />
                </button>
              </label>
            </div>

            <div>
              <label className="flex items-center justify-between cursor-pointer">
                <div>
                  <p className="font-medium text-[var(--text-primary)]">Hover Auto-Preview</p>
                  <p className="text-[var(--text-muted)] text-sm">Play trailers on hover (desktop only)</p>
                </div>
                <button
                  type="button"
                  role="switch"
                  aria-checked={appearance.hoverAutoPreview ?? true}
                  onClick={() => handleUpdateAppearance('hoverAutoPreview', !(appearance.hoverAutoPreview ?? true))}
                  className={`relative w-12 h-7 rounded-full transition-all duration-300 flex items-center p-1 ${
                    (appearance.hoverAutoPreview ?? true) ? 'bg-[var(--accent-gold)]' : 'bg-[var(--glass-ambient)]'
                  }`}
                >
                  <span className={`w-5 h-5 rounded-full bg-white transition-transform duration-300 ${
                    (appearance.hoverAutoPreview ?? true) ? 'translate-x-5' : 'translate-x-0'
                  }`} />
                </button>
              </label>
            </div>

            <div>
              <label className="flex items-center justify-between cursor-pointer">
                <div>
                  <p className="font-medium text-[var(--text-primary)]">Reduced Motion</p>
                  <p className="text-[var(--text-muted)] text-sm">Minimize animations for accessibility</p>
                </div>
                <button
                  type="button"
                  role="switch"
                  aria-checked={appearance.reducedMotion}
                  onClick={() => handleUpdateAppearance('reducedMotion', !appearance.reducedMotion)}
                  className={`relative w-12 h-7 rounded-full transition-all duration-300 flex items-center p-1 ${
                    appearance.reducedMotion ? 'bg-[var(--accent-gold)]' : 'bg-[var(--glass-ambient)]'
                  }`}
                >
                  <span className={`w-5 h-5 rounded-full bg-white transition-transform duration-300 ${
                    appearance.reducedMotion ? 'translate-x-5' : 'translate-x-0'
                  }`} />
                </button>
              </label>
            </div>

            <div>
              <label className="flex items-center justify-between cursor-pointer">
                <div>
                  <p className="font-medium text-[var(--text-primary)]">Hero Cinematic Mode</p>
                  <p className="text-[var(--text-muted)] text-sm">Enhanced atmospheric hero section</p>
                </div>
                <button
                  type="button"
                  role="switch"
                  aria-checked={appearance.heroCinematic}
                  onClick={() => handleUpdateAppearance('heroCinematic', !appearance.heroCinematic)}
                  className={`relative w-12 h-7 rounded-full transition-all duration-300 flex items-center p-1 ${
                    appearance.heroCinematic ? 'bg-[var(--accent-gold)]' : 'bg-[var(--glass-ambient)]'
                  }`}
                >
                  <span className={`w-5 h-5 rounded-full bg-white transition-transform duration-300 ${
                    appearance.heroCinematic ? 'translate-x-5' : 'translate-x-0'
                  }`} />
                </button>
              </label>
            </div>
          </div>
        </section>

        {/* Streaming Providers */}
        <section className="glass-frost border border-[var(--border-subtle)] rounded-2xl p-6 lg:p-8">
          <div className="flex items-center justify-between mb-6">
            <div className="flex items-center gap-3">
              <div className="w-10 h-10 rounded-lg glass-ambient flex items-center justify-center text-[var(--accent-gold)]">
                <LayoutGrid className="w-5 h-5" />
              </div>
              <div>
                <h2 className="font-display text-xl font-bold text-[var(--text-primary)]">Streaming Providers</h2>
                <p className="text-[var(--text-muted)] text-sm">Manage your active streaming hubs</p>
              </div>
            </div>
            <button
              type="button"
              onClick={() => setShowCustomProviderForm(!showCustomProviderForm)}
              className="btn btn-glass btn-sm glass-sheen"
            >
              <Plus className="w-4 h-4" />
              <span>Add Custom</span>
            </button>
          </div>

          {showCustomProviderForm && (
            <motion.div
              initial={{ opacity: 0, y: -10 }}
              animate={{ opacity: 1, y: 0 }}
              className="glass-ambient border border-[var(--border-subtle)] rounded-xl p-5 mb-6"
            >
              <h3 className="font-semibold text-[var(--text-primary)] mb-4">Add Custom Provider</h3>
              <div className="grid gap-4 sm:grid-cols-2">
                <div>
                  <label className="block text-sm font-medium text-[var(--text-secondary)] mb-2">Provider Name</label>
                  <input
                    type="text"
                    value={newProviderName}
                    onChange={(e) => setNewProviderName(e.target.value)}
                    placeholder="e.g., My Local Cinema"
                    className="input"
                  />
                </div>
                <div>
                  <label className="block text-sm font-medium text-[var(--text-secondary)] mb-2">Logo / Website URL</label>
                  <input
                    type="url"
                    value={newProviderUrl}
                    onChange={(e) => setNewProviderUrl(e.target.value)}
                    placeholder="https://example.com/logo.png"
                    className="input"
                  />
                </div>
              </div>
              <div className="flex gap-3 mt-4">
                <button type="button" onClick={handleAddCustomProvider} className="btn btn-primary btn-sm flex-1" disabled={!newProviderName.trim() || !newProviderUrl.trim()}>
                  Add Provider
                </button>
                <button type="button" onClick={() => setShowCustomProviderForm(false)} className="btn btn-glass btn-sm">Cancel</button>
              </div>
            </motion.div>
          )}

          <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4">
            {providers.map((provider) => (
              <ProviderCard
                key={provider.id}
                provider={provider}
                onToggle={(enabled) => handleProviderToggle(provider.id, enabled)}
                onRegionChange={(region) => handleProviderRegionChange(provider.id, region)}
                onRemove={() => DEFAULT_PROVIDERS.some((p) => p.id === provider.id) ? null : handleRemoveProvider(provider.id)}
                connecting={connectingProvider === provider.id}
              />
            ))}
          </div>

          {providers.filter((p) => !p.enabled).length > 0 && (
            <p className="text-[var(--text-muted)] text-sm mt-4">
              {providers.filter((p) => !p.enabled).length} provider{providers.filter((p) => !p.enabled).length !== 1 ? 's' : ''} disabled — enable to include in search results
            </p>
          )}
        </section>

        {/* Account & Sync */}
        <section className="glass-frost border border-[var(--border-subtle)] rounded-2xl p-6 lg:p-8">
          <div className="flex items-center gap-3 mb-6">
            <div className="w-10 h-10 rounded-lg glass-ambient flex items-center justify-center text-[var(--accent-gold)]">
              {user ? <UserCheck className="w-5 h-5" /> : <LogIn className="w-5 h-5" />}
            </div>
            <div>
              <h2 className="font-display text-xl font-bold text-[var(--text-primary)]">Account & Cloud Sync</h2>
              <p className="text-[var(--text-muted)] text-sm">Sign in to sync across devices</p>
            </div>
          </div>

          {user ? (
            <div className="space-y-4">
              <div className="glass-ambient border border-[var(--border-subtle)] rounded-xl p-5 flex items-center gap-4">
                {user.photoURL ? (
                  <img src={user.photoURL} alt="" referrerPolicy="no-referrer" className="w-14 h-14 rounded-full object-cover border border-[var(--border-default)]" />
                ) : (
                  <div className="w-14 h-14 rounded-full bg-[var(--accent-gold-dim)] text-[var(--accent-gold)] font-display text-xl font-bold flex items-center justify-center border border-[var(--border-gold)]">
                    {user.displayName?.slice(0, 1).toUpperCase() || 'B'}
                  </div>
                )}
                <div className="flex-1">
                  <p className="font-semibold text-[var(--text-primary)]">{user.displayName || 'BYNGE Member'}</p>
                  <p className="text-[var(--text-muted)] text-sm">{user.email}</p>
                  <div className="flex items-center gap-2 mt-2 text-sm">
                    <span className={`w-2 h-2 rounded-full ${cloudSyncStatus === 'synced' ? 'bg-emerald-400' : cloudSyncStatus === 'syncing' ? 'bg-[var(--accent-gold)] animate-pulse' : 'bg-red-400'}`} />
                    <span className="text-[var(--text-secondary)] capitalize">{cloudSyncStatus || 'unknown'}</span>
                  </div>
                </div>
              </div>

              <div className="grid gap-3 sm:grid-cols-2">
                <button type="button" onClick={onOpenAuth} className="btn btn-glass">
                  <SlidersHorizontal className="w-4 h-4" />
                  <span>Manage Synced Data</span>
                </button>
                <button type="button" onClick={() => requestConfirm({ title: 'Sign Out', message: 'You will be signed out. Local data will remain on this device.', confirmLabel: 'Sign Out', onConfirm: () => { /* handled by auth context */ } })} className="btn btn-glass text-red-300 hover:text-red-200 hover:border-red-400/30">
                  <LogOut className="w-4 h-4" />
                  <span>Sign Out</span>
                </button>
              </div>
            </div>
          ) : (
            <div className="space-y-4">
              <div className="glass-ambient border border-[var(--border-subtle)] rounded-xl p-6 text-center">
                <Cloud className="w-12 h-12 text-[var(--accent-cyan)] mx-auto mb-4" />
                <h3 className="font-display text-lg font-bold text-[var(--text-primary)] mb-2">Sign in to sync</h3>
                <p className="text-[var(--text-secondary)] text-sm mb-4 max-w-sm mx-auto">
                  Sync your providers, watchlist, and preferences across all your devices.
                </p>
                <button type="button" onClick={onOpenAuth} className="btn btn-primary">
                  <Lock className="w-4 h-4" />
                  <span>Sign In with Google</span>
                </button>
              </div>
            </div>
          )}

          {/* Sync Stats */}
          {user && (
            <div className="grid gap-3 sm:grid-cols-3 mt-4 pt-4 border-t border-[var(--border-subtle)]">
              <div className="glass-ambient rounded-xl p-4 text-center">
                <p className="font-mono text-2xl font-bold text-[var(--accent-gold)]">{watchlistCount}</p>
                <p className="text-[var(--text-muted)] text-xs">My List</p>
              </div>
              <div className="glass-ambient rounded-xl p-4 text-center">
                <p className="font-mono text-2xl font-bold text-[var(--accent-gold)]">{searchHistoryCount}</p>
                <p className="text-[var(--text-muted)] text-xs">Search History</p>
              </div>
              <div className="glass-ambient rounded-xl p-4 text-center">
                <p className="font-mono text-2xl font-bold text-[var(--accent-gold)]">{recentlyViewedCount}</p>
                <p className="text-[var(--text-muted)] text-xs">Recently Viewed</p>
              </div>
            </div>
          )}
        </section>

        {/* Data Management */}
        <section className="glass-frost border border-[var(--border-subtle)] rounded-2xl p-6 lg:p-8">
          <div className="flex items-center gap-3 mb-6">
            <div className="w-10 h-10 rounded-lg glass-ambient flex items-center justify-center text-[var(--accent-gold)]">
              <Database className="w-5 h-5" />
            </div>
            <div>
              <h2 className="font-display text-xl font-bold text-[var(--text-primary)]">Data Management</h2>
              <p className="text-[var(--text-muted)] text-sm">Clear local data or reset preferences</p>
            </div>
          </div>

          <div className="space-y-3">
            <button type="button" onClick={() => requestConfirm({ title: 'Clear Watchlist', message: `Remove all ${watchlistCount} titles from your watchlist?`, confirmLabel: 'Clear Watchlist', onConfirm: onClearWatchlist })} className="btn btn-glass w-full justify-start text-red-300 hover:text-red-200 hover:border-red-400/30">
              <Trash2 className="w-4 h-4" />
              <span>Clear Watchlist ({watchlistCount})</span>
            </button>
            <button type="button" onClick={() => requestConfirm({ title: 'Clear Search History', message: `Remove all ${searchHistoryCount} search terms?`, confirmLabel: 'Clear History', onConfirm: onClearSearchHistory })} className="btn btn-glass w-full justify-start">
              <RotateCcw className="w-4 h-4" />
              <span>Clear Search History ({searchHistoryCount})</span>
            </button>
            <button type="button" onClick={() => requestConfirm({ title: 'Clear Recently Viewed', message: `Remove all ${recentlyViewedCount} recently viewed titles?`, confirmLabel: 'Clear', onConfirm: onClearRecentlyViewed })} className="btn btn-glass w-full justify-start">
              <XCircle className="w-4 h-4" />
              <span>Clear Recently Viewed ({recentlyViewedCount})</span>
            </button>
            <button type="button" onClick={handleClearCache} className="btn btn-glass w-full justify-start">
              <RefreshCw className="w-4 h-4" />
              <span>Clear Server Cache</span>
            </button>
            <button type="button" onClick={() => requestConfirm({ title: 'Reset All Preferences', message: 'Reset theme, providers, and all settings to defaults?', confirmLabel: 'Reset All', onConfirm: onResetAll })} className="btn btn-glass w-full justify-start text-[var(--accent-gold)] hover:text-[var(--text-on-gold)] hover:bg-[var(--accent-gold-dim)] hover:border-[var(--border-gold)]">
              <RotateCcw className="w-4 h-4" />
              <span>Reset All to Defaults</span>
            </button>
          </div>
        </section>

        {/* System Status */}
        <section className="glass-frost border border-[var(--border-subtle)] rounded-2xl p-6 lg:p-8">
          <div className="flex items-center justify-between mb-6">
            <div className="flex items-center gap-3">
              <div className="w-10 h-10 rounded-lg glass-ambient flex items-center justify-center text-[var(--accent-gold)]">
                <Terminal className="w-5 h-5" />
              </div>
              <div>
                <h2 className="font-display text-xl font-bold text-[var(--text-primary)]">System Status</h2>
                <p className="text-[var(--text-muted)] text-sm">API, database & connection health</p>
              </div>
            </div>
            <button type="button" onClick={handleCheckTmdb} disabled={checkingTmdb} className="btn btn-glass btn-sm">
              <RefreshCw className={`w-4 h-4 ${checkingTmdb ? 'animate-spin' : ''}`} />
              <span>Check TMDB</span>
            </button>
          </div>

          <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-4">
            <div className="glass-ambient rounded-xl p-4">
              <div className="flex items-center gap-3">
                <div className="w-8 h-8 rounded-lg flex items-center justify-center" style={{ background: firestoreState === 'connected' ? 'rgba(16,185,129,0.15)' : firestoreState === 'connecting' ? 'rgba(212,168,67,0.15)' : 'rgba(239,68,68,0.15)' }}>
                  {firestoreState === 'connected' && <CheckCircle2 className="w-5 h-5 text-emerald-400" />}
                  {firestoreState === 'connecting' && <RefreshCw className="w-5 h-5 text-[var(--accent-gold)] animate-spin" />}
                  {firestoreState === 'disconnected' && <CloudOff className="w-5 h-5 text-red-400" />}
                  {firestoreState === 'error' && <AlertCircle className="w-5 h-5 text-red-400" />}
                </div>
                <div>
                  <p className="font-medium text-[var(--text-primary)]">Firestore</p>
                  <p className="text-[var(--text-muted)] text-xs capitalize">{firestoreState || 'unknown'}</p>
                </div>
              </div>
            </div>

            <div className="glass-ambient rounded-xl p-4">
              <div className="flex items-center gap-3">
                <div className="w-8 h-8 rounded-lg flex items-center justify-center bg-[var(--accent-cyan-dim)]">
                  <Cloud className="w-5 h-5 text-[var(--accent-cyan)]" />
                </div>
                <div>
                  <p className="font-medium text-[var(--text-primary)]">TMDB API</p>
                  <p className="text-[var(--text-muted)] text-xs">
                    {tmdbStatus?.healthy ? 'Healthy' : tmdbStatus ? 'Issues Detected' : 'Not Checked'}
                  </p>
                </div>
              </div>
            </div>

            <div className="glass-ambient rounded-xl p-4">
              <div className="flex items-center gap-3">
                <div className="w-8 h-8 rounded-lg flex items-center justify-center bg-[var(--accent-gold-dim)]">
                  <ShieldCheck className="w-5 h-5 text-[var(--accent-gold)]" />
                </div>
                <div>
                  <p className="font-medium text-[var(--text-primary)]">Auth</p>
                  <p className="text-[var(--text-muted)] text-xs">{user ? 'Signed In' : 'Guest Mode'}</p>
                </div>
              </div>
            </div>

            <div className="glass-ambient rounded-xl p-4">
              <div className="flex items-center gap-3">
                <div className="w-8 h-8 rounded-lg flex items-center justify-center bg-[var(--glass-frost)]">
                  <Database className="w-5 h-5 text-[var(--text-secondary)]" />
                </div>
                <div>
                  <p className="font-medium text-[var(--text-primary)]">Cache</p>
                  <p className="text-[var(--text-muted)] text-xs">Local storage active</p>
                </div>
              </div>
            </div>
          </div>

          {tmdbStatus && !tmdbStatus.healthy && tmdbStatus.errors.length > 0 && (
            <div className="mt-4 glass-frost border border-red-400/20 rounded-xl p-4">
              <p className="font-medium text-red-300 mb-2">TMDB Issues:</p>
              <ul className="text-red-200 text-sm space-y-1">
                {tmdbStatus.errors.map((err, i) => (
                  <li key={i}>• {err}</li>
                ))}
              </ul>
            </div>
          )}
        </section>

        {/* Dev Mode */}
        <section className="glass-frost border border-[var(--border-subtle)] rounded-2xl p-6 lg:p-8">
          <div className="flex items-center gap-3 mb-4">
            <div className="w-10 h-10 rounded-lg glass-ambient flex items-center justify-center text-[var(--accent-cyan)]">
              <Terminal className="w-5 h-5" />
            </div>
            <div>
              <h2 className="font-display text-xl font-bold text-[var(--text-primary)]">Developer Mode</h2>
              <p className="text-[var(--text-muted)] text-sm">Debug tools & advanced settings</p>
            </div>
          </div>

          <div className="flex flex-col sm:flex-row gap-3">
            <input
              type="password"
              value={devModeInput}
              onChange={(e) => setDevModeInput(e.target.value)}
              placeholder="Dev mode passcode"
              className="input flex-1"
            />
            <button
              type="button"
              onClick={handleDevModeToggle}
              className={`btn btn-sm ${devMode ? 'btn-glass text-[var(--accent-cyan)] hover:text-[var(--text-on-gold)] hover:bg-[var(--accent-cyan-dim)]' : 'btn-primary'}`}
            >
              {devMode ? 'Disable Dev Mode' : 'Enable Dev Mode'}
            </button>
          </div>

          {devMode && (
            <div className="mt-4 space-y-3">
              <p className="font-medium text-[var(--accent-cyan)]">Dev mode active</p>
              <div className="grid gap-2 sm:grid-cols-2">
                <button type="button" onClick={handleCheckTmdb} disabled={checkingTmdb} className="btn btn-glass btn-sm">
                  <RefreshCw className={`w-4 h-4 ${checkingTmdb ? 'animate-spin' : ''}`} />
                  <span>Force TMDB Check</span>
                </button>
                <button type="button" onClick={handleClearCache} className="btn btn-glass btn-sm">
                  <RefreshCw className="w-4 h-4" />
                  <span>Clear All Caches</span>
                </button>
                <button type="button" onClick={onRefreshCatalog || (() => {})} className="btn btn-glass btn-sm">
                  <RotateCcw className="w-4 h-4" />
                  <span>Refresh Catalog</span>
                </button>
              </div>
            </div>
          )}
        </section>
      </div>

      {/* Confirm Modal */}
      <AnimatePresence>
        {confirmAction && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="fixed inset-0 z-[80] bg-[var(--bg-void)]/80 backdrop-blur-md flex items-center justify-center p-4"
            onClick={(e) => { if (e.target === e.currentTarget) setConfirmAction(null); }}
            role="dialog"
            aria-modal="true"
            aria-labelledby="confirm-title"
          >
            <motion.div
              initial={{ opacity: 0, scale: 0.95, y: 16 }}
              animate={{ opacity: 1, scale: 1, y: 0 }}
              exit={{ opacity: 0, scale: 0.97, y: 8 }}
              transition={{ type: 'spring', stiffness: 300, damping: 25 }}
              className="glass-crystal border border-[var(--border-strong)] rounded-2xl p-6 max-w-md w-full"
            >
              <h3 id="confirm-title" className="font-display text-lg font-bold text-[var(--text-primary)] mb-2">
                {confirmAction.title}
              </h3>
              <p className="text-[var(--text-secondary)] text-sm mb-6">{confirmAction.message}</p>
              <div className="flex gap-3 justify-end">
                <button type="button" onClick={() => setConfirmAction(null)} className="btn btn-glass btn-sm">Cancel</button>
                <button type="button" onClick={() => { confirmAction.onConfirm(); setConfirmAction(null); }} className="btn btn-primary btn-sm">
                  {confirmAction.confirmLabel}
                </button>
              </div>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}