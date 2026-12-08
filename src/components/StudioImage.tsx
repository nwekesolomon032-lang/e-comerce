import React, {useEffect, useRef, useState} from 'react';
import {sanitizeImageOrLinkUrl} from '../utils/imageCompressor';

interface StudioImageProps {
  src: string;
  alt: string;
  className?: string;
  containerClassName?: string;
  objectPosition?: string;
  loading?: 'eager' | 'lazy';
}

export function StudioImage({
  src,
  alt,
  className = '',
  containerClassName = '',
  objectPosition = 'object-center',
  loading = 'lazy',
}: StudioImageProps) {
  const safeSrc = sanitizeImageOrLinkUrl(src);
  const imgRef = useRef<HTMLImageElement | null>(null);
  const [status, setStatus] = useState<'loading' | 'loaded' | 'error'>(() =>
    safeSrc ? 'loading' : 'error',
  );

  useEffect(() => {
    if (!safeSrc) {
      setStatus('error');
      return;
    }
    if (imgRef.current && imgRef.current.complete && imgRef.current.naturalWidth > 0) {
      setStatus('loaded');
    } else {
      setStatus('loading');
    }
  }, [safeSrc]);

  return (
    <div className={`relative overflow-hidden bg-[#EFECE4] ${containerClassName}`}>
      {status === 'loading' && (
        <div
          aria-hidden="true"
          className="absolute inset-0 animate-pulse bg-[#E9E4DA]"
        />
      )}

      {status === 'error' || !safeSrc ? (
        <div className="flex h-full w-full flex-col items-center justify-center bg-[#EFECE4] p-6 text-center">
          <span className="font-serif text-lg tracking-[0.2em] text-[#59544C]">VEYORA</span>
          <span className="mt-1 text-[11px] uppercase tracking-[0.14em] text-[#8B8478]">
            Studio Object
          </span>
        </div>
      ) : (
        <img
          ref={imgRef}
          src={safeSrc}
          alt={alt}
          loading={loading}
          onLoad={() => setStatus('loaded')}
          onError={() => setStatus('error')}
          className={`h-full w-full object-cover ${objectPosition} transition-opacity duration-300 ${
            status === 'loaded' ? 'opacity-100' : 'opacity-0'
          } ${className}`}
        />
      )}
    </div>
  );
}
