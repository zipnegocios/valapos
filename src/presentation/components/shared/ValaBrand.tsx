import React from "react";
import type { ResolvedMediaSlot } from "@/domain/entities/media-asset";

export function ValaLogo({
  variant = "dark",
  showPosBadge = true,
  className = "",
}: {
  variant?: "dark" | "light";
  showPosBadge?: boolean;
  className?: string;
}) {
  return (
    <span className={`inline-flex items-center gap-2 select-none ${className}`}>
      <img
        src="/brand/logo-vala.png"
        alt="VALA POS"
        width={120}
        height={36}
        className={`h-7 w-auto object-contain ${
          variant === "light" ? "brightness-0 invert" : ""
        }`}
      />
      {showPosBadge && (
        <span
          className={`rounded-md px-1.5 py-0.5 text-[10px] font-extrabold tracking-[0.14em] uppercase ${
            variant === "light"
              ? "bg-[var(--vala-cyan)]/20 text-[var(--vala-cyan-bright)] border border-[var(--vala-cyan)]/35"
              : "bg-[var(--vala-indigo)] text-white"
          }`}
        >
          POS
        </span>
      )}
    </span>
  );
}

export function ValaIsotipo({
  size = 32,
  className = "",
}: {
  size?: number;
  className?: string;
}) {
  return (
    <img
      src="/brand/isotipo-vala.png"
      alt="VALA"
      width={size}
      height={size}
      className={`object-contain ${className}`}
    />
  );
}

export function MediaSlotRenderer({
  slot,
  className = "",
  fallback,
  priority = false,
}: {
  slot: ResolvedMediaSlot;
  className?: string;
  fallback?: React.ReactNode;
  priority?: boolean;
}) {
  if (!slot.url) {
    return <>{fallback ?? null}</>;
  }

  const isVideo =
    slot.mimeType?.startsWith("video/") ||
    /\.(mp4|webm)(\?.*)?$/i.test(slot.url);

  if (isVideo) {
    return (
      <video
        src={slot.url}
        autoPlay
        loop
        muted
        playsInline
        aria-label={slot.altText}
        className={className}
      />
    );
  }

  return (
    <img
      src={slot.url}
      alt={slot.altText}
      loading={priority ? "eager" : "lazy"}
      fetchPriority={priority ? "high" : undefined}
      decoding="async"
      className={className}
    />
  );
}
