import React from 'react';
import type { NavSection } from '../types/media';
import { ByngeLogo } from './ByngeLogo';

interface FooterProps {
  onNavigate: (section: NavSection) => void;
}

export const Footer: React.FC<FooterProps> = ({ onNavigate }) => {
  return (
    <footer className="border-t border-white/[0.06] bg-[#050810] pb-24 md:pb-12 pt-12">
      <div className="max-w-[1380px] mx-auto px-5 md:px-10 space-y-8">
        <div className="flex flex-col md:flex-row md:items-center justify-between gap-6">
          <div className="space-y-2">
            <ByngeLogo />
            <p className="text-xs text-[#6B7280] tracking-wide">
              Discover. Explore. Experience.
            </p>
          </div>

          <nav aria-label="Footer navigation" className="flex flex-wrap items-center gap-x-6 gap-y-2 text-xs text-[#6B7280]">
            {(
              [
                { id: 'home', label: 'Home' },
                { id: 'movies', label: 'Movies' },
                { id: 'tv', label: 'TV Shows' },
                { id: 'discover', label: 'Discover' },
                { id: 'providers', label: 'Providers' },
                { id: 'mylist', label: 'My List' },
                { id: 'settings', label: 'Settings' },
              ] as Array<{ id: NavSection; label: string }>
            ).map((link) => (
              <button
                key={link.id}
                type="button"
                onClick={() => onNavigate(link.id)}
                className="hover:text-[#D0D5DD] transition-colors cursor-pointer"
              >
                {link.label}
              </button>
            ))}
          </nav>
        </div>

        <div className="pt-6 border-t border-white/[0.04] flex flex-col sm:flex-row sm:items-center justify-between gap-3 text-[10px] text-[#6B7280]/70 leading-relaxed">
          <p>
            This product uses the TMDB API for cinema metadata and artwork, but is not endorsed or certified by TMDB. TMDB provides metadata and artwork, not streaming rights or video content.
          </p>
          <p className="whitespace-nowrap shrink-0">© {new Date().getFullYear()} BYNGE</p>
        </div>
      </div>
    </footer>
  );
};
