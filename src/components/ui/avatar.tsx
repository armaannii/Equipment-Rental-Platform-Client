"use client";
import { useState } from "react";
import { cn } from "cn";

/**
 * Profile avatar with graceful fallback: if no image is provided, or the
 * image fails to load / is invalid, shows the user's initials on a
 * deterministic background colour derived from their name.
 */
const PALETTE = [
  "bg-[#14213d] text-white",
  "bg-[#f5a400] text-[#14213d]",
  "bg-[#0f766e] text-white",
  "bg-[#be185d] text-white",
  "bg-[#6d28d9] text-white",
  "bg-[#b45309] text-white",
  "bg-[#0369a1] text-white",
  "bg-[#15803d] text-white",
];

function colorFor(seed: string) {
  let h = 0;
  for (let i = 0; i < seed.length; i++) h = (h * 31 + seed.charCodeAt(i)) >>> 0;
  return PALETTE[h % PALETTE.length];
}

function initialsFor(name?: string, email?: string) {
  const source = (name || email || "").trim();
  if (!source) return "?";
  const parts = source.split(/\s+/).filter(Boolean);
  if (parts.length >= 2) return (parts[0][0] + parts[parts.length - 1][0]).toUpperCase();
  return parts[0].slice(0, 2).toUpperCase();
}

export default function Avatar({
  src,
  name,
  email,
  className,
  textClassName,
}: {
  src?: string | null;
  name?: string | null;
  email?: string;
  className?: string;
  textClassName?: string;
}) {
  const [failed, setFailed] = useState(false);
  const seed = name || email || "?";

  if (src && !failed) {
    return (
      // eslint-disable-next-line @next/next/no-img-element
      <img
        src={src}
        alt={name || "Profile"}
        className={cn("rounded-full object-cover", className)}
        onError={() => setFailed(true)}
      />
    );
  }

  return (
    <span
      aria-label={name || email || "Profile"}
      title={name || email}
      className={cn(
        "grid shrink-0 place-items-center rounded-full font-display font-black select-none",
        colorFor(seed),
        className ?? "size-10 text-sm",
        textClassName,
      )}
    >
      {initialsFor(name || undefined, email)}
    </span>
  );
}
