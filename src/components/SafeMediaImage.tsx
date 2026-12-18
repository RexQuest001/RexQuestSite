import { useState } from 'react';
import { Gamepad2 } from 'lucide-react';

interface SafeMediaImageProps {
  src?: string | null;
  alt: string;
  className?: string;
  fallbackTitle?: string;
  loading?: 'lazy' | 'eager';
}

export function SafeMediaImage({
  src,
  alt,
  className = 'w-full h-full object-cover',
  fallbackTitle,
  loading = 'lazy',
}: SafeMediaImageProps) {
  const [failed, setFailed] = useState(false);

  if (!src || failed) {
    return (
      <div
        className={`flex flex-col items-center justify-center gap-3 bg-gradient-to-br from-[#181B25] via-[#11131B] to-[#090A0F] text-[#A3A8B8] p-6 text-center ${className}`}
        role="img"
        aria-label={alt}
      >
        <Gamepad2 className="w-8 h-8 text-[#FF6B2C]/70" strokeWidth={1.5} />
        {fallbackTitle ? (
          <span className="font-display text-sm font-semibold text-white/80 line-clamp-2 max-w-[22ch]">
            {fallbackTitle}
          </span>
        ) : null}
      </div>
    );
  }

  return (
    <img
      src={src}
      alt={alt}
      loading={loading}
      referrerPolicy="no-referrer"
      onError={() => setFailed(true)}
      className={className}
    />
  );
}
