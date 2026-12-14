import { Eye, EyeOff } from "lucide-react";
import { cn } from "cn";

/** Eye toggle button placed inside a password field's relative wrapper. */
export default function PasswordToggle({
  visible,
  onToggle,
  label = "password",
}: {
  visible: boolean;
  onToggle: () => void;
  label?: string;
}) {
  return (
    <button
      type="button"
      onClick={onToggle}
      aria-pressed={visible}
      aria-label={visible ? `Hide ${label}` : `Show ${label}`}
      title={visible ? `Hide ${label}` : `Show ${label}`}
      className={cn(
        "absolute top-1/2 right-2 grid size-9 -translate-y-1/2 place-items-center rounded-full",
        "text-muted-foreground transition-colors hover:bg-muted hover:text-forest dark:hover:bg-white/10 dark:hover:text-white",
      )}
    >
      {visible ? <EyeOff className="size-[18px]" /> : <Eye className="size-[18px]" />}
    </button>
  );
}
