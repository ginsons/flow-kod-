import { useEffect, useRef, useState } from 'react';
import { ImageOff } from 'lucide-react';

interface ResilientImageProps {
  src: string;
  srcSet?: string;
  sizes?: string;
  fallbackSrc?: string;
  alt: string;
  className?: string;
  wrapperClassName?: string;
  fallbackTitle?: string;
  priority?: boolean;
  width?: number;
  height?: number;
}

export function ResilientImage({
  src,
  srcSet,
  sizes,
  fallbackSrc,
  alt,
  className = '',
  wrapperClassName = '',
  fallbackTitle,
  priority = false,
  width,
  height,
}: ResilientImageProps) {
  const containerRef = useRef<HTMLDivElement | null>(null);
  const [shouldLoad, setShouldLoad] = useState<boolean>(priority);
  const [isLoaded, setIsLoaded] = useState<boolean>(false);
  const [activeSrc, setActiveSrc] = useState<string>(src);
  const [activeSrcSet, setActiveSrcSet] = useState<string | undefined>(srcSet);
  const [hasError, setHasError] = useState<boolean>(false);

  useEffect(() => {
    setActiveSrc(src);
    setActiveSrcSet(srcSet);
    setHasError(false);
    setIsLoaded(false);
  }, [src, srcSet]);

  useEffect(() => {
    if (priority || shouldLoad) return;

    const el = containerRef.current;
    if (!el || typeof IntersectionObserver === 'undefined') {
      setShouldLoad(true);
      return;
    }

    const observer = new IntersectionObserver(
      (entries) => {
        for (const entry of entries) {
          if (entry.isIntersecting || entry.intersectionRatio > 0) {
            setShouldLoad(true);
            observer.disconnect();
            break;
          }
        }
      },
      {
        rootMargin: '140px 0px',
        threshold: 0.01,
      }
    );

    observer.observe(el);
    return () => observer.disconnect();
  }, [priority, shouldLoad]);

  const handleImageError = () => {
    if (fallbackSrc && activeSrc !== fallbackSrc) {
      setActiveSrc(fallbackSrc);
      setActiveSrcSet(undefined);
      return;
    }
    setHasError(true);
  };

  if (hasError) {
    return (
      <div
        className={`flex flex-col items-center justify-center bg-gradient-to-br from-[#EEF2F6] to-[#E2E8F0] text-[#475467] p-6 text-center ${className}`}
        role="img"
        aria-label={alt}
      >
        <ImageOff className="w-6 h-6 mb-2 text-[#64748B]" aria-hidden="true" />
        <span className="text-xs font-medium text-[#475467] max-w-[220px]">
          {fallbackTitle || alt}
        </span>
      </div>
    );
  }

  return (
    <div
      ref={containerRef}
      className={`relative overflow-hidden bg-[#E9EDF2] ${wrapperClassName || 'w-full h-full'}`}
    >
      {!isLoaded && (
        <div
          aria-hidden="true"
          className="absolute inset-0 bg-gradient-to-r from-[#E9EDF2] via-[#F4F6F9] to-[#E9EDF2] motion-safe:animate-pulse"
        />
      )}

      {shouldLoad && (
        <img
          src={activeSrc}
          srcSet={activeSrcSet}
          sizes={sizes}
          alt={alt}
          width={width}
          height={height}
          referrerPolicy="no-referrer"
          loading={priority ? 'eager' : 'lazy'}
          decoding={priority ? 'sync' : 'async'}
          fetchPriority={priority ? 'high' : 'low'}
          onLoad={() => setIsLoaded(true)}
          onError={handleImageError}
          className={`${className} transition-opacity duration-200 ${
            isLoaded ? 'opacity-100' : 'opacity-0'
          }`}
        />
      )}
    </div>
  );
}
