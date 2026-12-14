import { cn } from "cn";

type SectionHeadingProps = {
  eyebrow?: string;
  title: string;
  subtitle?: string;
  align?: "left" | "center";
  tone?: "light" | "dark";
  className?: string;
};

/**
 * Marketplace section heading: small amber eyebrow, sentence-case DM Sans
 * title, muted subtitle — modeled on BigRentz/Hygglo section patterns.
 */
export default function SectionHeading({
  eyebrow,
  title,
  subtitle,
  align = "center",
  tone = "light",
  className,
}: SectionHeadingProps) {
  const dark = tone === "dark";
  return (
    <div
      className={cn(
        "max-w-2xl",
        align === "center" ? "mx-auto text-center" : "text-left",
        className,
      )}
    >
      {eyebrow && (
        <span
          className={cn(
            "inline-flex items-center gap-2 font-display text-xs font-bold tracking-[0.14em] uppercase",
            dark ? "text-brand" : "text-forest dark:text-brand",
          )}
        >
          <span className="h-px w-6 bg-brand" aria-hidden="true" />
          {eyebrow}
          {align === "center" && <span className="h-px w-6 bg-brand" aria-hidden="true" />}
        </span>
      )}
      <h2
        className={cn(
          "heading-caps mt-3 text-3xl sm:text-4xl",
          dark ? "text-white" : "text-forest dark:text-white",
        )}
      >
        {title}
      </h2>
      {subtitle && (
        <p
          className={cn(
            "mt-3 text-base leading-relaxed",
            dark ? "text-white/70" : "text-muted-foreground",
          )}
        >
          {subtitle}
        </p>
      )}
    </div>
  );
}
