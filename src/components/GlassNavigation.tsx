import React, { useState } from 'react';
import {
  Bookmark,
  Compass,
  Film,
  Home,
  Layers,
  LayoutGrid,
  Search,
  Settings,
  Tv,
  User as UserIcon,
} from 'lucide-react';
import type { NavSection } from '../types/media';
import { useAuth } from '../contexts/AuthContext';
import { ByngeLogo, SKYE_STAR_MARK_SRC, SkyeEmblem } from './ByngeLogo';
import { GlassButton } from './GlassButton';

export const SKYE_AVATAR_SRC = SKYE_STAR_MARK_SRC;

interface GlassNavigationProps {
  activeSection: NavSection;
  onNavigate: (section: NavSection) => void;
  onOpenSearch: () => void;
  onOpenSkye: () => void;
  onOpenAuth: () => void;
  skyeOpen: boolean;
  watchlistCount: number;
}

const RAIL_ITEMS: Array<{
  id: NavSection | 'search_action';
  label: string;
  icon: React.ComponentType<{ className?: string }>;
}> = [
  { id: 'home', label: 'Home', icon: Home },
  { id: 'search_action', label: 'Search', icon: Search },
  { id: 'tv', label: 'TV Shows', icon: Tv },
  { id: 'movies', label: 'Movies', icon: Film },
  { id: 'discover', label: 'Discover', icon: Compass },
  { id: 'universes', label: 'Universes', icon: Layers },
  { id: 'providers', label: 'Providers', icon: LayoutGrid },
  { id: 'mylist', label: 'My List', icon: Bookmark },
];

const MOBILE_NAV: Array<{
  id: NavSection;
  label: string;
  icon: React.ComponentType<{ className?: string }>;
}> = [
  { id: 'home', label: 'Home', icon: Home },
  { id: 'movies', label: 'Movies', icon: Film },
  { id: 'tv', label: 'TV', icon: Tv },
  { id: 'discover', label: 'Discover', icon: Compass },
  { id: 'providers', label: 'Hubs', icon: LayoutGrid },
  { id: 'mylist', label: 'List', icon: Bookmark },
];

export const GlassNavigation: React.FC<GlassNavigationProps> = ({
  activeSection,
  onNavigate,
  onOpenSearch,
  onOpenSkye,
  onOpenAuth,
  skyeOpen,
  watchlistCount,
}) => {
  const [expanded, setExpanded] = useState(false);
  const { user } = useAuth();
  const userFirstName = user?.displayName?.split(' ')[0] || 'Account';

  return (
    <>
      {/* Desktop Left-Side Faded Gradient Navigation Rail (Zero hard vertical divider line, matching enhanced UI) */}
      <aside
        aria-label="Primary sidebar navigation"
        onMouseEnter={() => setExpanded(true)}
        onMouseLeave={() => setExpanded(false)}
        className={`hidden md:flex fixed top-0 left-0 bottom-0 z-40 flex-col justify-between py-6 transition-[width] duration-300 ease-[cubic-bezier(0.16,1,0.3,1)] ${
          expanded ? 'w-[260px]' : 'w-[92px]'
        }`}
        style={{
          background: expanded
            ? 'linear-gradient(90deg, rgba(5,8,16,0.98) 0%, rgba(5,8,16,0.93) 56%, rgba(5,8,16,0.58) 82%, rgba(5,8,16,0) 100%)'
            : 'linear-gradient(90deg, rgba(5,8,16,0.96) 0%, rgba(5,8,16,0.78) 58%, rgba(5,8,16,0.28) 84%, rgba(5,8,16,0) 100%)',
        }}
      >
        {/* Top BYNGE Glossy Brand Emblem */}
        <div className="px-5">
          <button
            type="button"
            onClick={() => onNavigate('home')}
            aria-label="BYNGE Home"
            className="flex items-center gap-3.5 rounded-2xl py-1 cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-white/40"
          >
            <ByngeLogo compact size="lg" />
            <span
              className={`font-display text-[17px] font-bold tracking-[0.26em] bg-gradient-to-b from-[#FFFFFF] via-[#E3E7EE] to-[#9DA5B4] bg-clip-text text-transparent whitespace-nowrap transition-all duration-200 ${
                expanded
                  ? 'opacity-100 translate-x-0'
                  : 'opacity-0 -translate-x-2 pointer-events-none w-0 overflow-hidden'
              }`}
            >
              BYNGE
            </span>
          </button>
        </div>

        {/* Center Vertical Navigation Stack (Screenshot 66 clean icon + sliding label rhythm) */}
        <nav
          aria-label="Primary navigation"
          className="flex flex-col gap-1.5 px-4 my-auto"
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
                  if (isSearch) {
                    onOpenSearch();
                  } else {
                    onNavigate(item.id as NavSection);
                  }
                }}
                aria-label={isSearch ? 'Open global search' : item.label}
                aria-current={isActive ? 'page' : undefined}
                className={`group relative h-11 px-3 rounded-xl flex items-center gap-4 transition-all duration-200 cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-white/40 ${
                  isActive
                    ? 'text-white'
                    : 'text-[#8B94A3] hover:text-[#F1F3F6]'
                }`}
              >
                <span className="relative flex items-center justify-center w-6 h-6 shrink-0">
                  <Icon
                    className={`w-[20px] h-[20px] transition-all duration-200 ${
                      isActive
                        ? 'text-white scale-110 drop-shadow-[0_0_10px_rgba(255,255,255,0.35)]'
                        : 'group-hover:scale-110 group-hover:text-white'
                    }`}
                    aria-hidden="true"
                  />
                  {item.id === 'mylist' && watchlistCount > 0 && (
                    <span className="absolute -top-1.5 -right-2 min-w-[15px] h-[15px] px-1 rounded-full bg-[#F1F3F6] text-[#07090D] font-mono-num text-[9px] font-bold flex items-center justify-center">
                      {watchlistCount}
                    </span>
                  )}
                </span>

                <span
                  className={`text-[15px] tracking-[-0.01em] whitespace-nowrap transition-all duration-200 ${
                    isActive ? 'font-semibold text-white' : 'font-medium'
                  } ${
                    expanded
                      ? 'opacity-100 translate-x-0'
                      : 'opacity-0 -translate-x-2 pointer-events-none w-0 overflow-hidden'
                  }`}
                >
                  {item.label}
                </span>
              </button>
            );
          })}

          {/* Skye AI Star Emblem Trigger */}
          <div className="pt-2 mt-1">
            <button
              type="button"
              onClick={onOpenSkye}
              aria-label="Open Skye AI concierge"
              aria-pressed={skyeOpen}
              className={`group relative h-11 px-2.5 rounded-xl flex items-center gap-3.5 transition-all duration-200 cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-white/40 ${
                skyeOpen
                  ? 'text-white'
                  : 'text-[#8B94A3] hover:text-[#F1F3F6]'
              }`}
            >
              <SkyeEmblem
                size="sm"
                alt="Skye AI"
                className="shadow-[0_0_18px_rgba(241,243,246,0.22)] transition-transform duration-200 group-hover:scale-105"
              />
              <span
                className={`text-[15px] font-medium whitespace-nowrap transition-all duration-200 ${
                  expanded
                    ? 'opacity-100 translate-x-0'
                    : 'opacity-0 -translate-x-2 pointer-events-none w-0 overflow-hidden'
                }`}
              >
                Skye
              </span>
            </button>
          </div>
        </nav>

        {/* Bottom Account + Settings Controls */}
        <div className="px-4 flex flex-col gap-1.5">
          <button
            type="button"
            onClick={onOpenAuth}
            aria-label={user ? `Account: ${userFirstName}` : 'Sign in to BYNGE'}
            className="group relative h-11 px-3 rounded-xl flex items-center gap-4 transition-all duration-200 cursor-pointer text-[#8B94A3] hover:text-[#F1F3F6] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-white/40"
          >
            <span className="relative flex items-center justify-center w-6 h-6 shrink-0">
              {user?.photoURL ? (
                <img
                  src={user.photoURL}
                  alt=""
                  referrerPolicy="no-referrer"
                  className="w-6 h-6 rounded-full object-cover border border-white/30 group-hover:scale-105 transition-transform"
                />
              ) : user ? (
                <span className="w-6 h-6 rounded-full bg-[#F1F3F6] text-[#07090D] font-display text-[11px] font-bold flex items-center justify-center">
                  {userFirstName.slice(0, 1).toUpperCase()}
                </span>
              ) : (
                <UserIcon
                  className="w-[20px] h-[20px] transition-transform duration-200 group-hover:scale-110"
                  aria-hidden="true"
                />
              )}
              {user && (
                <span
                  aria-hidden="true"
                  className="absolute -bottom-0.5 -right-0.5 w-2 h-2 rounded-full bg-emerald-400 ring-2 ring-[#07090D]"
                />
              )}
            </span>
            <span
              className={`text-[15px] font-medium whitespace-nowrap truncate transition-all duration-200 ${
                user ? 'text-[#E2E6ED]' : ''
              } ${
                expanded
                  ? 'opacity-100 translate-x-0'
                  : 'opacity-0 -translate-x-2 pointer-events-none w-0 overflow-hidden'
              }`}
            >
              {user ? userFirstName : 'Sign In'}
            </span>
          </button>

          <button
            type="button"
            onClick={() => onNavigate('settings')}
            aria-label="Open settings"
            aria-current={activeSection === 'settings' ? 'page' : undefined}
            className={`group relative h-11 px-3 rounded-xl flex items-center gap-4 transition-all duration-200 cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-white/40 ${
              activeSection === 'settings'
                ? 'text-white'
                : 'text-[#8B94A3] hover:text-[#F1F3F6]'
            }`}
          >
            <span className="flex items-center justify-center w-6 h-6 shrink-0">
              <Settings
                className={`w-[20px] h-[20px] transition-transform duration-200 ${
                  activeSection === 'settings'
                    ? 'text-white scale-110'
                    : 'group-hover:scale-110'
                }`}
                aria-hidden="true"
              />
            </span>
            <span
              className={`text-[15px] whitespace-nowrap transition-all duration-200 ${
                activeSection === 'settings' ? 'font-semibold text-white' : 'font-medium'
              } ${
                expanded
                  ? 'opacity-100 translate-x-0'
                  : 'opacity-0 -translate-x-2 pointer-events-none w-0 overflow-hidden'
              }`}
            >
              Settings
            </span>
          </button>
        </div>
      </aside>

      {/* Mobile Compact Top Header (52px) */}
      <header className="md:hidden fixed top-0 inset-x-0 z-40 h-[54px] px-4 flex items-center justify-between bg-[#050810]/88 backdrop-blur-xl border-b border-white/[0.05]">
        <button
          type="button"
          onClick={() => onNavigate('home')}
          aria-label="BYNGE Home mobile"
          className="cursor-pointer py-1"
        >
          <ByngeLogo size="sm" />
        </button>
        <div className="flex items-center gap-1">
          <button
            type="button"
            onClick={onOpenSkye}
            aria-label="Open Skye AI mobile"
            className="w-9 h-9 rounded-full inline-flex items-center justify-center active:scale-95 transition-transform"
          >
            <SkyeEmblem size="sm" alt="" />
          </button>
          <button
            type="button"
            onClick={() => onNavigate('universes')}
            aria-label="Open universe watchlists mobile"
            className={`w-9 h-9 rounded-xl inline-flex items-center justify-center ${
              activeSection === 'universes' ? 'text-white bg-white/[0.08]' : 'text-[#C7CDD6]'
            }`}
          >
            <Layers className="w-4 h-4" aria-hidden="true" />
          </button>
          <button
            type="button"
            onClick={onOpenSearch}
            aria-label="Open global search mobile"
            className="w-9 h-9 rounded-xl inline-flex items-center justify-center text-[#C7CDD6] hover:text-white active:bg-white/[0.08]"
          >
            <Search className="w-4 h-4" aria-hidden="true" />
          </button>
          <button
            type="button"
            onClick={() => onNavigate('settings')}
            aria-label="Open settings mobile"
            className={`w-9 h-9 rounded-xl inline-flex items-center justify-center ${
              activeSection === 'settings' ? 'text-white bg-white/[0.08]' : 'text-[#C7CDD6]'
            }`}
          >
            <Settings className="w-4 h-4" aria-hidden="true" />
          </button>
          <button
            type="button"
            onClick={onOpenAuth}
            aria-label={user ? 'Open account mobile' : 'Sign in mobile'}
            className="relative w-9 h-9 rounded-full inline-flex items-center justify-center text-[#C7CDD6] hover:text-white active:scale-95 transition-transform"
          >
            {user?.photoURL ? (
              <img
                src={user.photoURL}
                alt=""
                referrerPolicy="no-referrer"
                className="w-6 h-6 rounded-full object-cover border border-white/[0.1] hover:border-white/[0.2] transition-colors"
              />
            ) : user ? (
              <span className="w-6 h-6 rounded-full bg-[#F1F3F6] text-[#07090D] font-display text-[10px] font-bold flex items-center justify-center">
                {userFirstName.slice(0, 1).toUpperCase()}
              </span>
            ) : (
              <UserIcon className="w-4 h-4" aria-hidden="true" />
            )}
          </button>
        </div>
      </header>

      {/* Mobile Floating Glass Bottom Navigation (56px) */}
      <nav
        aria-label="Mobile navigation"
        className="md:hidden fixed bottom-[max(0.5rem,env(safe-area-inset-bottom))] inset-x-3 z-40 h-[56px] glass-nav rounded-2xl px-1.5 grid grid-cols-6 items-center shadow-[0_14px_36px_-8px_rgba(0,0,0,0.9)]"
      >
        {MOBILE_NAV.map((item) => {
          const Icon = item.icon;
          const isActive = activeSection === item.id;
          return (
            <button
              key={item.id}
              type="button"
              onClick={() => onNavigate(item.id)}
              aria-current={isActive ? 'page' : undefined}
              className={`flex flex-col items-center justify-center gap-0.5 h-11 rounded-xl transition-colors ${
                isActive ? 'text-white bg-white/[0.08]' : 'text-[#6B7280]'
              }`}
            >
              <Icon className="w-4 h-4 shrink-0" aria-hidden="true" />
              <span className="text-[10px] font-medium leading-none truncate max-w-full">
                {item.label}
              </span>
            </button>
          );
        })}
      </nav>
    </>
  );
};
