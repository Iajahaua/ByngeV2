import React from 'react';
import { SlidersHorizontal } from 'lucide-react';
import type { StreamingProvider } from '../types/media';
import { GlassButton } from './GlassButton';
import { ProviderCard } from './ProviderCard';

interface ProviderCollectionProps {
  providers: StreamingProvider[];
  onManageProviders?: () => void;
  title?: string;
  subtitle?: string;
  compact?: boolean;
}

export const ProviderCollection: React.FC<ProviderCollectionProps> = ({
  providers,
  onManageProviders,
  title = 'Providers',
  subtitle,
  compact = false,
}) => {
  const enabledProviders = providers.filter((p) => p.enabled);

  return (
    <section aria-labelledby="streaming-universe-heading" className="w-full">
      <div className="flex items-end justify-between gap-4 mb-4 sm:mb-5">
        <div>
          <h2
            id="streaming-universe-heading"
            className="font-display text-xl sm:text-2xl font-semibold text-[#F1F3F6] tracking-tight"
          >
            {title}
          </h2>
          {subtitle && (
            <p className="text-xs sm:text-sm text-[#9199A6] mt-1">{subtitle}</p>
          )}
        </div>
        {onManageProviders && (
          <GlassButton variant="ghost" size="sm" onClick={onManageProviders}>
            <SlidersHorizontal className="w-3.5 h-3.5" aria-hidden="true" />
            <span>Manage</span>
          </GlassButton>
        )}
      </div>

      {enabledProviders.length === 0 ? (
        <div className="glass-surface rounded-2xl p-8 text-center">
          <p className="text-sm text-[#9199A6] mb-4">
            No streaming providers are currently enabled in your registry.
          </p>
          {onManageProviders && (
            <GlassButton variant="glass" size="sm" onClick={onManageProviders}>
              Enable Providers in Settings
            </GlassButton>
          )}
        </div>
      ) : (
        <div
          className={`grid ${
            compact
              ? 'grid-cols-2 sm:grid-cols-3 gap-3.5'
              : 'grid-cols-2 sm:grid-cols-3 lg:grid-cols-5 gap-3.5 sm:gap-4'
          }`}
        >
          {enabledProviders.map((provider) => (
            <ProviderCard key={provider.id} provider={provider} compact={compact} />
          ))}
        </div>
      )}
    </section>
  );
};
