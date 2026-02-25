/**
 * SafeImage.tsx
 *
 * A drop-in replacement for <img> that adds:
 *  - URL sanitisation (blocks javascript:, data:, http:// mixed-content)
 *  - Skeleton loading state while the image fetches
 *  - Graceful error fallback — never breaks the UI
 *  - Lazy loading by default (passes loading="lazy" unless overridden)
 *  - Console logging of broken URLs for monitoring
 *  - No CORS issues — uses the browser's native img loading pipeline
 */

import { useState, useCallback } from "react";
import { sanitizeImageUrl } from "@/lib/imageUtils";
import { ImageIcon } from "lucide-react";

interface SafeImageProps extends React.ImgHTMLAttributes<HTMLImageElement> {
  src: string | null | undefined;
  alt: string;
  /** Custom fallback rendered when the image fails or src is invalid */
  fallback?: React.ReactNode;
  /** Extra class applied to the outer wrapper div (only used when fallback is shown) */
  wrapperClassName?: string;
}

const DefaultFallback = ({ className }: { className?: string }) => (
  <div
    className={`flex items-center justify-center bg-muted text-muted-foreground ${className ?? ""}`}
    aria-hidden="true"
  >
    <ImageIcon className="h-6 w-6 opacity-40" />
  </div>
);

export function SafeImage({
  src,
  alt,
  className,
  fallback,
  wrapperClassName,
  loading = "lazy",
  ...rest
}: SafeImageProps) {
  const safeSrc = sanitizeImageUrl(src);

  const [status, setStatus] = useState<"idle" | "loading" | "loaded" | "error">(
    safeSrc ? "loading" : "error"
  );

  const handleLoad = useCallback(() => {
    setStatus("loaded");
  }, []);

  const handleError = useCallback(() => {
    if (safeSrc) {
      /* Log broken URLs so server-side monitoring can pick these up. */
      console.error(`[SafeImage] Failed to load image: ${safeSrc}`, {
        alt,
        timestamp: new Date().toISOString(),
      });
    }
    setStatus("error");
  }, [safeSrc, alt]);

  if (!safeSrc || status === "error") {
    return (
      <div className={wrapperClassName ?? className ?? ""}>
        {fallback ?? <DefaultFallback className={className} />}
      </div>
    );
  }

  return (
    <>
      {/* Skeleton shown while image is loading */}
      {status === "loading" && (
        <div
          className={`animate-pulse bg-muted ${className ?? ""}`}
          aria-hidden="true"
        />
      )}
      <img
        src={safeSrc}
        alt={alt}
        loading={loading}
        decoding="async"
        onLoad={handleLoad}
        onError={handleError}
        className={`${className ?? ""} ${status === "loading" ? "invisible absolute" : ""}`}
        {...rest}
      />
    </>
  );
}
