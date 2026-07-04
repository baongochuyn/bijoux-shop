import { useState } from 'react';
import { placeholder } from '../utils/placeholder.js';

/**
 * <img> that swaps to an elegant SVG placeholder if the real src fails
 * (e.g. a dead Unsplash link or offline). Keeps the layout premium.
 */
export default function SmartImage({ src, alt, category, label, ...rest }) {
  const [failed, setFailed] = useState(false);
  const fallback = placeholder(category, label || alt || '');
  return (
    <img
      src={failed || !src ? fallback : src}
      alt={alt}
      loading="lazy"
      onError={() => setFailed(true)}
      {...rest}
    />
  );
}
