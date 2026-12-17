import { useState } from 'react';
import { Building2 } from 'lucide-react';

interface PropertyImageProps {
  src?: string;
  alt: string;
  titleFallback?: string;
  className?: string;
}

export function PropertyImage({
  src,
  alt,
  titleFallback = 'Anantha Property',
  className = 'w-full h-full object-cover',
}: PropertyImageProps) {
  const [failed, setFailed] = useState(false);

  if (!src || failed) {
    return (
      <div
        className="w-full h-full bg-gradient-to-br from-[#0B172A] via-[#132645] to-[#1D355B] flex flex-col items-center justify-center p-6 text-center select-none"
        role="img"
        aria-label={alt}
      >
        <Building2 className="w-8 h-8 text-[#C59333] mb-3" strokeWidth={1.5} />
        <span className="font-display text-lg font-semibold text-[#F8F7F4] tracking-wide">
          {titleFallback}
        </span>
        <span className="text-xs text-[#C59333] mt-1">Karimnagar, Telangana</span>
      </div>
    );
  }

  return (
    <img
      src={src}
      alt={alt}
      referrerPolicy="no-referrer"
      loading="lazy"
      onError={() => setFailed(true)}
      className={className}
    />
  );
}
