import React, { memo, useEffect, useRef, useState } from 'react';
import { Film } from 'lucide-react';

interface MediaArtworkProps {
  src: string | null | undefined;
  alt: string;
  title?: string;
  aspect?: 'poster' | 'backdrop' | 'square';
  className?: string;
  priority?: boolean;
}

const MediaArtworkComponent: React.FC<MediaArtworkProps> = ({
  src,
  alt,
  title,
  className = '',
  priority = false,
}) => {
  const imgRef = useRef<HTMLImageElement>(null);
  const [failed, setFailed] = useState(false);
  const [loaded, setLoaded] = useState(false);

  useEffect(() => {
    setFailed(false);
    const el = imgRef.current;
    if (el && el.complete && el.naturalWidth > 0) {
      setLoaded(true);
    } else {
      setLoaded(false);
    }
  }, [src]);

  if (!src || failed) {
    return (
      <div
        role="img"
        aria-label={alt}
        className={`relative flex flex-col items-center justify-center bg-gradient-to-br from-[#141A24] via-[#0D1118] to-[#07090D] border border-white/[0.08] overflow-hidden ${className}`}
      >
        <div className="absolute inset-0 bg-[radial-gradient(circle_at_30%_20%,rgba(255,255,255,0.08),transparent_60%)]" />
        <Film className="w-7 h-7 text-[#9199A6]/60 mb-2 relative z-10" aria-hidden="true" />
        {title && (
          <span className="px-4 text-center font-display text-xs font-medium text-[#C7CDD6] line-clamp-2 relative z-10">
            {title}
          </span>
        )}
      </div>
    );
  }

  return (
    <div className={`relative overflow-hidden bg-[#0D1118] ${className}`}>
      {!loaded && (
        <div
          aria-hidden="true"
          className="absolute inset-0 bg-gradient-to-br from-[#141A26] via-[#0E131D] to-[#090C12]"
        />
      )}
      <img
        ref={imgRef}
        src={src}
        alt={alt}
        referrerPolicy="no-referrer"
        loading={priority ? 'eager' : 'lazy'}
        decoding="async"
        onLoad={() => setLoaded(true)}
        onError={() => setFailed(true)}
        className={`w-full h-full object-cover object-center transition-opacity duration-300 ${
          loaded ? 'opacity-100' : 'opacity-0'
        }`}
      />
    </div>
  );
};

export const MediaArtwork = memo(MediaArtworkComponent);
