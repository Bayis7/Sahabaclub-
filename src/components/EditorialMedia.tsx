import { useState } from 'react';
import { Camera } from 'lucide-react';
import { resolveAssetUrl } from '../lib/validation';

interface EditorialMediaProps {
  src?: string;
  alt: string;
  className?: string;
  aspectClass?: string;
  placeholderLabel?: string;
  placeholderSublabel?: string;
  monochrome?: boolean;
  priority?: boolean;
  imgClassName?: string;
}

export function EditorialMedia({
  src,
  alt,
  className = '',
  aspectClass = 'aspect-[4/3]',
  placeholderLabel = 'Replaceable Photography Slot',
  placeholderSublabel = 'Upload image in Admin Dashboard',
  monochrome = true,
  priority = false,
  imgClassName = '',
}: EditorialMediaProps) {
  const [failed, setFailed] = useState(false);

  if (src && !failed) {
    return (
      <div className={`relative overflow-hidden bg-[#171817] ${aspectClass} ${className}`}>
        <img
          src={resolveAssetUrl(src)}
          alt={alt}
          referrerPolicy="no-referrer"
          loading={priority ? 'eager' : 'lazy'}
          onError={() => setFailed(true)}
          className={`w-full h-full object-cover transition-transform duration-700 ease-out ${
            monochrome ? 'grayscale contrast-[1.04]' : ''
          } ${imgClassName}`}
        />
      </div>
    );
  }

  return (
    <div
      className={`relative overflow-hidden bg-[#171817] border border-[#F2F0EB]/12 flex flex-col items-center justify-center text-center p-6 ${aspectClass} ${className}`}
      role="img"
      aria-label={alt}
    >
      {/* Subtle architectural film frame crosshair */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-4 border border-[#F2F0EB]/8"
      />
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-0 bg-[radial-gradient(circle_at_center,rgba(242,240,235,0.04)_0%,transparent_65%)]"
      />
      <Camera className="w-5 h-5 text-[#77796C] stroke-[1.3] mb-3" aria-hidden="true" />
      <p className="font-display text-xs uppercase tracking-[0.2em] text-[#A8A8A2]">
        {placeholderLabel}
      </p>
      <p className="text-[11px] text-[#77796C] mt-1.5 max-w-[22ch] leading-relaxed">
        {placeholderSublabel}
      </p>
    </div>
  );
}
