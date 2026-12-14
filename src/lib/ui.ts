import { cn } from "cn";

/**
 * Shared button styles — pill shape, marketplace style
 * (amber primary CTA like BigRentz, navy outline secondary).
 */
export function buttonStyles(
  variant: "primary" | "outline" | "light" = "primary",
): string {
  return cn(
    "inline-flex items-center justify-center gap-2 rounded-full px-6 py-3 font-display text-sm font-bold tracking-wide transition-all duration-200",
    "focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-brand",
    variant === "primary" &&
      "bg-brand text-forest shadow-sm hover:bg-forest hover:text-white dark:hover:bg-white dark:hover:text-forest",
    variant === "outline" &&
      "border border-forest/25 bg-transparent text-forest hover:border-forest hover:bg-forest hover:text-white dark:border-white/25 dark:text-white dark:hover:bg-white dark:hover:text-forest",
    variant === "light" &&
      "border border-white/40 bg-transparent text-white hover:bg-white hover:text-forest",
  );
}
