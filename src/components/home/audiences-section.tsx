"use client";
import Link from "next/link";
import { ArrowRight, TrendingUp, Wrench } from "lucide-react";
import Reveal from "@/components/ui/reveal";

export default function AudiencesSection() {
  return (

      <section className="py-16 lg:py-24">
        <div className="mx-auto grid max-w-7xl gap-5 px-4 sm:px-6 lg:grid-cols-2 lg:px-8">
          <Reveal>
            <div className="flex h-full flex-col rounded-3xl bg-forest p-8 text-white sm:p-10 dark:bg-card dark:ring-1 dark:ring-white/10">
              <span className="inline-flex w-fit items-center gap-2 rounded-full bg-white/10 px-3 py-1 text-xs font-bold uppercase tracking-wide text-brand">
                <TrendingUp className="size-3.5" /> For renters
              </span>
              <h3 className="heading-caps mt-5 text-2xl sm:text-3xl">
                Find equipment for your next job
              </h3>
              <p className="mt-3 flex-1 leading-relaxed text-white/70">
                Real per-date availability, transparent per-day/weekly/monthly
                pricing, and payment confirmation you can trust. No deposits
                lost to double-bookings.
              </p>
              <Link
                href="/equipment"
                className="mt-7 inline-flex w-fit items-center gap-2 rounded-full bg-brand px-6 py-3 text-sm font-bold text-forest transition-colors hover:bg-white"
              >
                Start browsing <ArrowRight className="size-4" />
              </Link>
            </div>
          </Reveal>
          <Reveal delay={90}>
            <div className="flex h-full flex-col rounded-3xl border border-border bg-card p-8 sm:p-10 dark:border-white/10">
              <span className="inline-flex w-fit items-center gap-2 rounded-full bg-brand/15 px-3 py-1 text-xs font-bold uppercase tracking-wide text-forest dark:text-brand">
                <Wrench className="size-3.5" /> For owners
              </span>
              <h3 className="heading-caps mt-5 text-2xl text-forest sm:text-3xl dark:text-white">
                Turn idle equipment into income
              </h3>
              <p className="mt-3 flex-1 leading-relaxed text-muted-foreground">
                List in minutes, keep control of your fleet, and watch earnings
                land in one dashboard. An admin approves every listing before it
                goes public.
              </p>
              <Link
                href="/pages/sign-up"
                className="mt-7 inline-flex w-fit items-center gap-2 rounded-full bg-forest px-6 py-3 text-sm font-bold text-white transition-colors hover:bg-brand hover:text-forest dark:bg-white dark:text-forest dark:hover:bg-brand"
              >
                Become an owner <ArrowRight className="size-4" />
              </Link>
            </div>
          </Reveal>
        </div>
      </section>
  );
}
