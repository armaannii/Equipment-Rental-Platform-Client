"use client";
import { buttonStyles } from "@/lib/ui";
import { cn } from "cn";
export default function ErrorPage({ reset }: { error: Error; reset: () => void }) {
  return (
    <section className="mx-auto max-w-2xl px-4 pt-44 pb-28 text-center">
      <h1 className="heading-caps text-3xl text-forest dark:text-brand">Something Went Wrong</h1>
      <p className="mt-3 text-muted-foreground">An unexpected error occurred. Please try again.</p>
      <button onClick={reset} className={cn(buttonStyles("primary"), "mt-7")}>Try Again</button>
    </section>
  );
}
