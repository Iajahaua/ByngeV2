import React, { useState } from 'react';
import {
  Home,
  Film,
  Tv,
  Compass,
  LayoutGrid,
  Bookmark,
  Search,
  Settings,
  Star,
  User,
  LogOut,
  SlidersHorizontal,
  Layers as LayersIcon,
} from 'lucide-react';
import type { NavSection } from '../types/media';
import { useAuth } from '../contexts/AuthContext';
import { ByngeLogo } from './ByngeLogo';
import { SkyeEmblem } from './ByngeLogo';

const RAIL_ITEMS: Array<{
  id: NavSection | 'search_action';
  label: string;
  icon: React.ComponentType<{ className?: string }>;
}> = [
  { id: 'home', label: 'Home', icon: Home },
  { id: 'search_action', label: 'Search', icon: Search },
  { id: 'movies', label: 'Movies', icon: Film },
  { id: 'tv', label: 'TV Shows', icon: Tv },
  { id: 'discover', label: 'Discover', icon: Compass },
  { id: 'universes', label: 'Universes', icon: LayersIcon },
  { id: 'providers', label: 'Providers', icon: LayoutGrid },
  { id: 'mylist', label: 'My List', icon: Bookmark },
];

interface CinematicRailProps {
  activeSection: NavSection;
  onNavigate: (section: NavSection) => void;
  onOpenSearch: () => void;
  onOpenSkye: () => void;
  onOpenAuth: () => void;
  skyeOpen: boolean;
  watchlistCount: number;
  user: { displayName?: string | null; photoURL?: string | null; email?: string | null } | null;
}

export const CinematicRail: React.FC<CinematicRailProps> = ({
  activeSection,
  onNavigate,
  onOpenSearch,
  onOpenSkye,
  onOpenAuth,
  skyeOpen,
  watchlistCount,
  user,
}) => {
  const [expanded, setExpanded] = useState(false);
  const { user: authUser } = useAuth();
  const currentUser = user || authUser;
  const userFirstName = currentUser?.displayName?.split(' ')[0] || 'Account';

  return (
    <>
      {/* Desktop Left-Side Cinematic Rail */}
      <aside
        aria-label="Primary navigation"
        onMouseEnter={() => setExpanded(true)}
        onMouseLeave={() => setExpanded(false)}
        className={`hidden lg:flex fixed top-[72px] left-0 bottom-0 z-[50] flex-col justify-between transition-all duration-500 ease-out-quart ${
          expanded ? 'w-[280px]' : 'w-[88px]'
        }`}
        style={{
          background: expanded
            ? 'linear-gradient(180deg, rgba(10,16,32,0.98) 0%, rgba(10,16,32,0.92) 40%, rgba(10,16,32,0.6) 75%, rgba(10,16,32,0) 100%)'
            : 'linear-gradient(180deg, rgba(10,16,32,0.96) 0%, rgba(10,16,32,0.7) 50%, rgba(10,16,32,0.2) 80%, rgba(10,16,32,0) 100%)',
        }}
      >
        {/* Ambient glow */}
        <div
          aria-hidden="true"
          className="absolute top-0 left-0 right-0 h-[200px] pointer-events-none"
          style={{
            background: 'radial-gradient(ellipse at 50% 0%, rgba(212,168,67,0.06) 0%, transparent 70%)',
          }}
        />

        {/* Top Brand */}
        <div className="relative px-5 pt-4 pb-6 flex-shrink-0">
          <button
            type="button"
            onClick={() => onNavigate('home')}
            aria-label="BYNGE Home"
            className="flex items-center gap-3 rounded-xl py-2 cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--accent-primary)] focus-visible:ring-offset-2 focus-visible:ring-offset-[var(--bg-void)]"
          >
            <ByngeLogo compact size="lg" />
            <span
              className={`font-display text-lg font-bold tracking-[0.08em] bg-gradient-to-b from-[var(--silver-50)] via-[var(--accent-gold)] to-[var(--silver-200)] bg-clip-text text-transparent whitespace-nowrap transition-all duration-300 ease-out-cubic ${
                expanded
                  ? 'opacity-100 translate-x-0'
                  : 'opacity-0 -translate-x-3 pointer-events-none w-0 overflow-hidden'
              }`}
            >
              BYNGE
            </span>
          </button>
        </div>

        {/* Navigation Stack */}
        <nav
          aria-label="Primary navigation"
          className="relative flex flex-col gap-1.5 px-3 my-auto"
        >
          {RAIL_ITEMS.map((item) => {
            const Icon = item.icon;
            const isSearch = item.id === 'search_action';
            const isActive = isSearch
              ? activeSection === 'search'
              : activeSection === item.id;

            return (
              <button
                key={item.id}
                type="button"
                onClick={() => {
                  if (isSearch) onOpenSearch();
                  else onNavigate(item.id as NavSection);
                }}
                aria-label={isSearch ? 'Open global search' : item.label}
                aria-current={isActive ? 'page' : undefined}
                className={`group relative h-12 px-3 rounded-xl flex items-center gap-4 transition-all duration-300 ease-out-cubic cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--accent-primary)] focus-visible:ring-offset-2 focus-visible:ring-offset-[var(--bg-void)] ${
                  isActive
                    ? 'text-[var(--text-primary)] bg-[var(--glass-frost)] backdrop-blur-md border border-[var(--border-gold)]'
                    : 'text-[var(--text-secondary)] hover:text-[var(--text-primary)] hover:bg-[var(--glass-ambient)]'
                }`}
              >
                <span className="relative flex items-center justify-center w-7 h-7 shrink-0">
                  <Icon
                    className={`w-[22px] h-[22px] transition-all duration-300 ${
                      isActive
                        ? 'text-[var(--accent-gold)] scale-110 drop-shadow-[0_0_12px_rgba(212,168,67,0.4)]'
                        : 'group-hover:scale-110 group-hover:text-[var(--text-primary)]'
                    }`}
                    aria-hidden="true"
                  />
                  {item.id === 'mylist' && watchlistCount > 0 && (
                    <span className="absolute -top-1 -right-1 min-w-[18px] h-[18px] px-1.5 rounded-full bg-[var(--accent-gold)] text-[var(--text-on-gold)] font-mono text-[10px] font-bold flex items-center justify-center animate-pulse-glow">
                      {watchlistCount}
                    </span>
                  )}
                </span>

                <span
                  className={`text-sm tracking-[0.01em] whitespace-nowrap transition-all duration-300 ${
                    isActive ? 'font-semibold' : 'font-medium'
                  } ${
                    expanded
                      ? 'opacity-100 translate-x-0'
                      : 'opacity-0 -translate-x-3 pointer-events-none w-0 overflow-hidden'
                  }`}
                >
                  {item.label}
                </span>
              </button>
            );
          })}

          {/* Skye AI Trigger */}
          <div className="pt-2 mt-2 border-t border-[var(--border-subtle)]">
            <button
              type="button"
              onClick={onOpenSkye}
              aria-label="Open Skye AI concierge"
              aria-pressed={skyeOpen}
              className={`group relative w-full h-12 px-3 rounded-xl flex items-center gap-3.5 transition-all duration-300 ease-out-cubic cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--accent-cyan)] focus-visible:ring-offset-2 focus-visible:ring-offset-[var(--bg-void)] ${
                skyeOpen
                  ? 'text-[var(--accent-cyan)] bg-[var(--accent-cyan-dim)] border border-[var(--border-cyan)]'
                  : 'text-[var(--text-secondary)] hover:text-[var(--accent-cyan)] hover:bg-[var(--accent-cyan-dim)]'
              }`}
            >
              <SkyeEmblem
                size="sm"
                alt="Skye AI"
                className="transition-transform duration-300 group-hover:scale-105 drop-shadow-[0_0_16px_rgba(0,212,255,0.3)]"
              />
              <span
                className={`text-sm font-medium whitespace-nowrap transition-all duration-300 ${
                  expanded
                    ? 'opacity-100 translate-x-0'
                    : 'opacity-0 -translate-x-3 pointer-events-none w-0 overflow-hidden'
                }`}
              >
                Skye AI
              </span>
            </button>
          </div>
        </nav>

        {/* Bottom Account & Settings */}
        <div className="relative px-3 pb-4 flex flex-col gap-1.5">
          <button
            type="button"
            onClick={onOpenAuth}
            aria-label={currentUser ? `Account: ${userFirstName}` : 'Sign in to BYNGE'}
            className="group relative w-full h-12 px-3 rounded-xl flex items-center gap-4 transition-all duration-300 ease-out-cubic cursor-pointer text-[var(--text-secondary)] hover:text-[var(--text-primary)] hover:bg-[var(--glass-ambient)] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--accent-primary)] focus-visible:ring-offset-2 focus-visible:ring-offset-[var(--bg-void)]"
          >
            <span className="relative flex items-center justify-center w-7 h-7 shrink-0">
              {currentUser?.photoURL ? (
                <img
                  src={currentUser.photoURL}
                  alt=""
                  referrerPolicy="no-referrer"
                  className="w-7 h-7 rounded-full object-cover border border-[var(--border-default)] group-hover:scale-105 transition-transform duration-300"
                />
              ) : currentUser ? (
                <span className="w-7 h-7 rounded-full bg-[var(--accent-gold-dim)] text-[var(--accent-gold)] font-display text-xs font-bold flex items-center justify-center border border-[var(--border-gold)]">
                  {userFirstName.slice(0, 1).toUpperCase()}
                </span>
              ) : (
                <User className="w-[22px] h-[22px] transition-transform duration-300 group-hover:scale-110" aria-hidden="true" />
              )}
              {currentUser && (
                <span
                  aria-hidden="true"
                  className="absolute -bottom-0.5 -right-0.5 w-2.5 h-2.5 rounded-full bg-emerald-400 ring-2 ring-[var(--bg-void)]"
                />
              )}
            </span>
            <span
              className={`text-sm font-medium whitespace-nowrap truncate transition-all duration-300 ${
                currentUser ? 'text-[var(--text-primary)]' : ''
              } ${
                expanded
                  ? 'opacity-100 translate-x-0'
                  : 'opacity-0 -translate-x-3 pointer-events-none w-0 overflow-hidden'
              }`}
            >
              {currentUser ? userFirstName : 'Sign In'}
            </span>
          </button>

          <button
            type="button"
            onClick={() => onNavigate('settings')}
            aria-label="Open settings"
            aria-current={activeSection === 'settings' ? 'page' : undefined}
            className={`group relative w-full h-12 px-3 rounded-xl flex items-center gap-4 transition-all duration-300 ease-out-cubic cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--accent-primary)] focus-visible:ring-offset-2 focus-visible:ring-offset-[var(--bg-void)] ${
              activeSection === 'settings'
                ? 'text-[var(--text-primary)] bg-[var(--glass-frost)] border border-[var(--border-gold)]'
                : 'text-[var(--text-secondary)] hover:text-[var(--text-primary)] hover:bg-[var(--glass-ambient)]'
            }`}
          >
            <span className="flex items-center justify-center w-7 h-7 shrink-0">
              <Settings
                className={`w-[22px] h-[22px] transition-transform duration-300 ${
                  activeSection === 'settings'
                    ? 'text-[var(--accent-gold)] scale-110'
                    : 'group-hover:scale-110'
                }`}
                aria-hidden="true"
              />
            </span>
            <span
              className={`text-sm whitespace-nowrap transition-all duration-300 ${
                activeSection === 'settings' ? 'font-semibold' : 'font-medium'
              } ${
                expanded
                  ? 'opacity-100 translate-x-0'
                  : 'opacity-0 -translate-x-3 pointer-events-none w-0 overflow-hidden'
              }`}
            >
              Settings
            </span>
          </button>
        </div>
      </aside>

      {/* Rail Edge Glow */}
      <div
        className="hidden lg:fixed top-[72px] left-[88px] bottom-0 z-[49] w-1 pointer-events-none"
        style={{
          background: 'linear-gradient(90deg, rgba(212,168,67,0.08) 0%, transparent 100%)',
        }}
        aria-hidden="true"
      />
    </>
  );
};