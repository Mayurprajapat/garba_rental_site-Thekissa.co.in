import { useState, type CSSProperties } from 'react';

type ManagedImageProps = {
  src?: string | null;
  alt: string;
  fit?: 'contain' | 'cover';
  className?: string;
  fallbackClassName?: string;
  fallbackText?: string;
  loading?: 'eager' | 'lazy';
  decoding?: 'async' | 'sync' | 'auto';
  draggable?: boolean;
  fetchPriority?: 'high' | 'low' | 'auto';
  style?: CSSProperties;
};

export default function ManagedImage({
  src,
  alt,
  fit = 'contain',
  className = '',
  fallbackClassName,
  fallbackText = 'No photo',
  loading = 'lazy',
  decoding = 'async',
  draggable,
  fetchPriority,
  style,
}: ManagedImageProps) {
  const imageSrc = src?.trim() ?? '';
  const [failedSrc, setFailedSrc] = useState('');

  if (!imageSrc || failedSrc === imageSrc) {
    return (
      <div
        role="img"
        aria-label={alt ? `${alt} (image unavailable)` : 'Image unavailable'}
        className={fallbackClassName ?? `grid place-items-center overflow-hidden bg-black/[.04] text-center text-[10px] text-neutral-500 ${className}`}
      >
        {fallbackText}
      </div>
    );
  }

  return (
    <img
      src={imageSrc}
      alt={alt}
      loading={loading}
      decoding={decoding}
      draggable={draggable}
      fetchPriority={fetchPriority}
      onError={() => setFailedSrc(imageSrc)}
      className={className}
      style={{ ...style, objectFit: fit }}
    />
  );
}
