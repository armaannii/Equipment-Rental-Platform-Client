import Link from "next/link";
import { buttonStyles } from "@/lib/ui";
import { cn } from "cn";
export default function NotFound() {
  return (
    <section className="mx-auto max-w-2xl px-4 pt-44 pb-28 text-center">
      <p className="font-display text-7xl font-black text-brand">404</p>
      <h1 className="heading-caps mt-3 text-3xl text-forest dark:text-white">Page Not Found</h1>
      <p className="mt-3 text-muted-foreground">The page you’re looking for doesn’t exist or has moved.</p>
      <Link href="/" className={cn(buttonStyles("primary"), "mt-7 inline-flex")}>Back to Home</Link>
    </section>
  );
}
