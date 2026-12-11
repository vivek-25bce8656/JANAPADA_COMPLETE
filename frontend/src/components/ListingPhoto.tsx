import { useEffect, useState } from "react";
import { ImageOff } from "lucide-react";
import { buildApiUrl } from "../services/api";

interface ListingPhotoProps {
  photoUrl: string;
  listingId: string;
  alt: string;
  className?: string;
  /** When true or when no token is provided, loads from the public verified URL directly. */
  isPublic?: boolean;
  /** Authenticated scope when viewing unverified/draft/archived listing photos. */
  authScope?: "provider" | "admin";
  token?: string | null;
}

function extractFilename(photoUrl: string): string {
  const clean = photoUrl.split("?")[0];
  const parts = clean.split("/");
  return parts[parts.length - 1] || "";
}

export function ListingPhoto({
  photoUrl,
  listingId,
  alt,
  className = "h-36 w-full rounded-xl border border-ivory-300 object-cover",
  isPublic = true,
  authScope = "provider",
  token = null,
}: ListingPhotoProps) {
  const [resolvedSrc, setResolvedSrc] = useState<string | null>(
    isPublic || !token ? buildApiUrl(photoUrl) : null
  );
  const [failed, setFailed] = useState(false);

  useEffect(() => {
    setFailed(false);
    if (isPublic || !token) {
      setResolvedSrc(buildApiUrl(photoUrl));
      return;
    }

    const filename = extractFilename(photoUrl);
    if (!filename) {
      setFailed(true);
      return;
    }

    const authPath =
      authScope === "admin"
        ? `/api/v1/admin/listings/${listingId}/photos/${encodeURIComponent(filename)}`
        : `/api/v1/provider/listings/${listingId}/photos/${encodeURIComponent(filename)}`;

    let active = true;
    let objectUrl: string | null = null;

    fetch(buildApiUrl(authPath), {
      headers: { Authorization: `Bearer ${token}` },
    })
      .then((res) => {
        if (!res.ok) {
          throw new Error("Photo unavailable");
        }
        return res.blob();
      })
      .then((blob) => {
        if (!active) return;
        objectUrl = URL.createObjectURL(blob);
        setResolvedSrc(objectUrl);
      })
      .catch(() => {
        if (active) {
          setFailed(true);
        }
      });

    return () => {
      active = false;
      if (objectUrl) {
        URL.revokeObjectURL(objectUrl);
      }
    };
  }, [authScope, isPublic, listingId, photoUrl, token]);

  if (failed) {
    return (
      <div
        className={`flex items-center justify-center bg-ivory-100 text-forest-600 ${className}`}
        aria-label={alt}
      >
        <ImageOff className="h-5 w-5" aria-hidden="true" />
      </div>
    );
  }

  if (!resolvedSrc) {
    return (
      <div
        className={`animate-pulse bg-ivory-200 ${className}`}
        aria-hidden="true"
      />
    );
  }

  return (
    <img
      src={resolvedSrc}
      alt={alt}
      loading="lazy"
      decoding="async"
      onError={() => setFailed(true)}
      className={className}
    />
  );
}
