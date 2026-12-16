"use client";
import { CalendarCheck, CreditCard, Search, Truck } from "lucide-react";
import SectionHeading from "@/components/ui/section-heading";
import Reveal from "@/components/ui/reveal";

const STEPS = [
  {
    icon: Search,
    title: "Search & compare",
    text: "Filter by category, price, rental type and availability. Every card shows live stock.",
  },
  {
    icon: CalendarCheck,
    title: "Book your dates",
    text: "Choose start/end and quantity. We verify real inventory on the server.",
  },
  {
    icon: CreditCard,
    title: "Pay securely",
    text: "Stripe Checkout holds your units for 30 minutes, then confirms on payment.",
  },
  {
    icon: Truck,
    title: "Receive & return",
    text: "Track your rental in your dashboard from delivery to return.",
  },
];

export default function HowItWorksSection() {
  return (

      <section id="how-it-works" className="py-16 lg:py-24">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <SectionHeading
            eyebrow="How it works"
            title="From search to site-ready in four steps"
          />
          <div className="relative mt-14 grid gap-10 sm:grid-cols-2 lg:grid-cols-4 lg:gap-6">
            <span
              className="absolute left-0 right-0 top-6 hidden border-t-2 border-dashed border-border lg:block dark:border-white/15"
              aria-hidden="true"
            />
            {STEPS.map((s, i) => (
              <Reveal key={s.title} delay={i * 70}>
                <div className="relative">
                  <span className="relative z-10 grid size-12 place-items-center rounded-2xl bg-forest text-brand shadow-soft dark:bg-brand dark:text-forest">
                    <s.icon className="size-5" />
                  </span>
                  <p className="mt-4 text-xs font-bold uppercase tracking-widest text-brand">
                    Step {i + 1}
                  </p>
                  <h3 className="mt-1.5 font-display text-lg font-bold text-forest dark:text-white">
                    {s.title}
                  </h3>
                  <p className="mt-2 text-sm leading-relaxed text-muted-foreground">
                    {s.text}
                  </p>
                </div>
              </Reveal>
            ))}
          </div>
        </div>
      </section>
  );
}
