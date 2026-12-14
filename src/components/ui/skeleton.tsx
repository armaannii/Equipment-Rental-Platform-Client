import { cn } from "cn";

/**
 * Shared pulsing placeholder used by Suspense fallbacks across the app.
 * Size/shape come from `className` so one primitive can stand in for any
 * heading, card, image or form field.
 */
export default function Skeleton({ className }: { className?: string }) {
  return (
    <div
      aria-hidden="true"
      className={cn(
        "animate-pulse bg-forest/10 motion-reduce:animate-none dark:bg-white/10",
        className,
      )}
    />
  );
}
