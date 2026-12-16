import { cn } from "cn";

/**
 * RentEquip logo mark: a bold geometric "R" for RentEquip on the brand-amber
 * tile, with the bowl counter cut as a hex bolt hole — a nod to machinery /
 * equipment rather than a generic tool icon.
 */
export function LogoMark({ className }: { className?: string }) {
  return (
    <svg
      viewBox="0 0 48 48"
      className={cn("size-9 shrink-0", className)}
      role="img"
      aria-label="RentEquip logo"
    >
      <rect width="48" height="48" rx="11" fill="#f5a400" />
      {/* R stem + bowl */}
      <path
        d="M14 38V10h12.2c5.6 0 9.8 3.9 9.8 9s-4.2 9-9.8 9H21v10z"
        fill="#14213d"
      />
      {/* R diagonal leg */}
      <path d="M22.5 25.5 38 38h-8.5l-10-10.5z" fill="#14213d" />
      {/* Hex bolt hole in the bowl */}
      <polygon
        points="25,19 26.5,16.4 29.5,16.4 31,19 29.5,21.6 26.5,21.6"
        fill="#f5a400"
      />
    </svg>
  );
}

export default function Logo({ className }: { className?: string }) {
  return (
    <span className={cn("flex items-center gap-2.5", className)}>
      <LogoMark />
      <span className="font-display text-lg font-black tracking-tight">
        Rent<span className="text-brand">Equip</span>
      </span>
    </span>
  );
}
