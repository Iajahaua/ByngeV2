import React from 'react';
import type { NavSection } from '../types/media';
import { ByngeLogo } from './ByngeLogo';
import { Film, Tv, Compass, LayoutGrid, Bookmark, Settings, Heart, Sparkles } from 'lucide-react';
import { Layers } from 'lucide-react';

interface CinematicFooterProps {
  onNavigate: (section: NavSection) => void;
}

const FOOTER_NAV: Array<{ id: NavSection; label: string; icon: React.ComponentType<{ className?: string }> }> = [
  { id: 'home', label: 'Home', icon: Sparkles },
  { id: 'movies', label: 'Movies', icon: Film },
  { id: 'tv', label: 'TV Shows', icon: Tv },
  { id: 'discover', label: 'Discover', icon: Compass },
  { id: 'universes', label: 'Universes', icon: Layers },
  { id: 'providers', label: 'Providers', icon: LayoutGrid },
  { id: 'mylist', label: 'My List', icon: Bookmark },
  { id: 'settings', label: 'Settings', icon: Settings },
];

export const CinematicFooter: React.FC<CinematicFooterProps> = ({ onNavigate }) => {
  return (
    <footer className="relative border-t border-[var(--border-subtle)] bg-gradient-to-t from-[var(--bg-void)] via-[var(--bg-deep)] to-[var(--bg-void)] pt-16 pb-12 lg:pb-8">
      {/* Ambient Glow */}
      <div
        className="absolute top-0 left-1/2 -translate-x-1/2 w-[600px] h-[200px] pointer-events-none"
        style={{
          background: 'radial-gradient(ellipse at center, rgba(212,168,67,0.04) 0%, transparent 70%)',
        }}
        aria-hidden="true"
      />

      <div className="container relative z-10">
        <div className="flex flex-col lg:flex-row lg:items-center lg:justify-between gap-8 mb-12">
          {/* Brand */}
          <div className="space-y-3">
            <button
              type="button"
              onClick={() => onNavigate('home')}
              aria-label="BYNGE Home"
              className="inline-flex items-center cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--accent-primary)] focus-visible:ring-offset-2 focus-visible:ring-offset-[var(--bg-void)] rounded-lg"
            >
              <ByngeLogo size="lg" compact={false} />
            </button>
            <p className="text-[var(--text-muted)] text-sm tracking-wide uppercase font-medium">
              Discover. Explore. Experience.
            </p>
          </div>

          {/* Navigation */}
          <nav aria-label="Footer navigation" className="flex flex-wrap items-center justify-center lg:justify-end gap-x-6 gap-y-3">
            {FOOTER_NAV.map((link) => {
              const Icon = link.icon;
              return (
                <button
                  key={link.id}
                  type="button"
                  onClick={() => onNavigate(link.id)}
                  className="flex items-center gap-2 px-3 py-2 rounded-lg text-sm font-medium text-[var(--text-secondary)] hover:text-[var(--text-primary)] hover:bg-[var(--glass-ambient)] transition-all duration-300 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--accent-primary)]"
                >
                  <Icon className="w-4 h-4" aria-hidden="true" />
                  <span>{link.label}</span>
                </button>
              );
            })}
          </nav>
        </div>

        {/* Divider */}
        <hr className="divider-cinematic mb-8" />

        {/* Bottom Info */}
        <div className="flex flex-col lg:flex-row lg:items-center lg:justify-between gap-4 text-[var(--text-muted)] text-xs leading-relaxed">
          <p className="max-w-2xl">
            This product uses the TMDB API for cinema metadata and artwork, but is not endorsed or certified by TMDB.
            TMDB provides metadata and artwork, not streaming rights or video content.
          </p>
          <div className="flex flex-wrap items-center justify-center lg:justify-end gap-4">
            <span className="whitespace-nowrap shrink-0">© {new Date().getFullYear()} BYNGE</span>
            <span className="flex items-center gap-1.5 text-[var(--accent-gold)]">
              <Heart className="w-3.5 h-3.5" aria-hidden="true" />
              <span className="font-medium">Crafted for cinema lovers</span>
            </span>
          </div>
        </div>
      </div>
    </footer>
  );
};

// Need to import Layers
import { Layers } from 'lucide-react';