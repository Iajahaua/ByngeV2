import React from 'react';
import { Search, Menu, Star, User, Settings, LogOut, Bookmark, Layers } from 'lucide-react';
import type { NavSection } from '../types/media';
import { ByngeLogo } from './ByngeLogo';
import { SkyeEmblem } from './ByngeLogo';

interface CinematicNavProps {
  scrolled: boolean;
  activeSection: NavSection;
  onNavigate: (section: NavSection) => void;
  onOpenSearch: () => void;
  onOpenSkye: () => void;
  onOpenAuth: () => void;
  skyeOpen: boolean;
  watchlistCount: number;
  user: { displayName?: string | null; photoURL?: string | null; email?: string | null } | null;
}

export const CinematicNav: React.FC<CinematicNavProps> = ({
  scrolled,
  activeSection,
  onNavigate,
  onOpenSearch,
  onOpenSkye,
  onOpenAuth,
  skyeOpen,
  watchlistCount,
  user,
}) => {
  const userFirstName = user?.displayName?.split(' ')[0] || 'Account';

  return (
    <header
      className={`nav-cinematic fixed top-0 left-0 right-0 z-[60] transition-all duration-500 ease-out-quart ${
        scrolled ? 'scrolled' : ''
      }`}
      role="banner"
    >
      <div className="container flex items-center justify-between gap-4 h-[72px]">
        {/* Logo */}
        <button
          type="button"
          onClick={() => onNavigate('home')}
          aria-label="BYNGE Home"
          className="flex items-center gap-3 cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--accent-primary)] focus-visible:ring-offset-2 focus-visible:ring-offset-[var(--bg-void)] rounded-lg -ml-2"
        >
          <ByngeLogo size="lg" compact />
        </button>

        {/* Desktop Navigation Links */}
        <nav
          className="hidden lg:flex items-center gap-1"
          aria-label="Main navigation"
        >
          {[
            { id: 'movies', label: 'Movies', icon: null },
            { id: 'tv', label: 'TV Shows', icon: null },
            { id: 'discover', label: 'Discover', icon: null },
            { id: 'universes', label: 'Universes', icon: Layers },
            { id: 'providers', label: 'Providers', icon: null },
            { id: 'mylist', label: 'My List', icon: Bookmark },
          ].map((item) => {
            const isActive = activeSection === item.id;
            const Icon = item.icon;
            return (
              <button
                key={item.id}
                type="button"
                onClick={() => onNavigate(item.id)}
                aria-current={isActive ? 'page' : undefined}
                className={`nav-link px-4 py-2.5 relative ${
                  isActive ? 'text-[var(--text-primary)]' : 'text-[var(--text-secondary)] hover:text-[var(--text-primary)]'
                }`}
              >
                {Icon && <Icon className="w-4 h-4 inline mr-1.5" aria-hidden="true" />}
                <span>{item.label}</span>
                {item.id === 'mylist' && watchlistCount > 0 && (
                  <span className="absolute -top-1 right-2 min-w-[16px] h-[16px] px-1 rounded-full bg-[var(--accent-gold)] text-[var(--text-on-gold)] font-mono text-[10px] font-bold flex items-center justify-center">
                    {watchlistCount}
                  </span>
                )}
              </button>
            );
          })}
        </nav>

        {/* Right Actions */}
        <div className="flex items-center gap-2">
          {/* Search */}
          <button
            type="button"
            onClick={onOpenSearch}
            aria-label="Search (⌘K)"
            className="btn btn-glass btn-sm hidden sm:flex items-center gap-2 px-4"
            title="Search (⌘K)"
          >
            <Search className="w-4 h-4" aria-hidden="true" />
            <span className="hidden sm:inline">Search</span>
            <kbd className="hidden lg:inline-flex items-center gap-1 px-1.5 py-0.5 rounded text-[10px] font-mono text-[var(--text-muted)] bg-[var(--bg-surface)] border border-[var(--border-subtle)]">
              ⌘K
            </kbd>
          </button>

          {/* Skye */}
          <button
            type="button"
            onClick={onOpenSkye}
            aria-label="Open Skye AI"
            aria-pressed={skyeOpen}
            className={`btn btn-sm glass-sheen-gold ${skyeOpen ? 'btn-primary' : 'btn-glass'} px-4`}
          >
            <SkyeEmblem size="sm" alt="" />
            <span className="hidden sm:inline">Skye</span>
          </button>

          {/* Account / Auth */}
          <div className="relative">
            <button
              type="button"
              onClick={onOpenAuth}
              aria-label={user ? `Account: ${userFirstName}` : 'Sign in to BYNGE'}
              aria-expanded={false}
              aria-haspopup="true"
              className="btn btn-glass btn-sm flex items-center gap-2 px-3 pr-4"
            >
              {user?.photoURL ? (
                <img
                  src={user.photoURL}
                  alt=""
                  referrerPolicy="no-referrer"
                  className="w-8 h-8 rounded-full object-cover border border-[var(--border-default)]"
                />
              ) : user ? (
                <span className="w-8 h-8 rounded-full bg-[var(--accent-gold-dim)] text-[var(--accent-gold)] font-display text-sm font-bold flex items-center justify-center border border-[var(--border-gold)]">
                  {userFirstName.slice(0, 1).toUpperCase()}
                </span>
              ) : (
                <User className="w-5 h-5 text-[var(--text-secondary)]" aria-hidden="true" />
              )}
              <span className="hidden sm:inline text-sm font-medium {user ? 'text-[var(--text-primary)]' : 'text-[var(--text-secondary)]'}">
                {user ? userFirstName : 'Sign In'}
              </span>
            </button>

            {/* Dropdown - simplified for now */}
          </div>

          {/* Mobile Menu Button */}
          <button
            type="button"
            className="btn btn-glass btn-sm lg:hidden"
            aria-label="Open menu"
          >
            <Menu className="w-5 h-5" aria-hidden="true" />
          </button>
        </div>
      </div>
    </header>
  );
};