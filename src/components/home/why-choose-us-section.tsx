"use client";
import { BadgeDollarSign, CalendarCheck, Clock, CreditCard, ShieldCheck, Truck } from "lucide-react";
import SectionHeading from "@/components/ui/section-heading";
import Reveal from "@/components/ui/reveal";

const WHY = [
  {
    icon: ShieldCheck,
    title: "Verified listings",
    text: "Every item is reviewed and approved before it appears publicly. No mystery gear, no surprises.",
  },
  {
    icon: CalendarCheck,
    title: "Live, per-date availability",
    text: "Inventory is checked against real overlapping bookings — units can't be double-booked.",
  },
  {
    icon: CreditCard,
    title: "Secure Stripe payments",
    text: "You're charged through Stripe Checkout and confirmed only after webhook verification.",
  },
  {
    icon: BadgeDollarSign,
    title: "Affordable, transparent pricing",
    text: "One clear rule everywhere: Daily per day, Weekly per 7 days, Monthly per 30 days. Pick the rental period that fits your job — no hidden fees, no surprises.",
  },
  {
    icon: Truck,
    title: "Delivery, coordinated",
    text: "Delivery details travel with your booking; track everything from My Rentals.",
  },
  {
    icon: Clock,
    title: "Ready in minutes",
    text: "Search, book your dates, pay — most rentals are confirmed before your coffee cools.",
  },
];

export default function WhyChooseUsSection() {
  return (

      <section className="py-4 pb-16 lg:pb-24">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <SectionHeading
            eyebrow="Built for trust"
            title="Why rent through RentEquip"
          />
          <div className="mt-12 grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
            {WHY.map((w, i) => (
              <Reveal key={w.title} delay={i * 50}>
                <div className="h-full rounded-2xl border border-border bg-card p-6 shadow-soft dark:border-white/10">
                  <span className="grid size-11 place-items-center rounded-xl bg-brand/15 text-forest dark:text-brand">
                    <w.icon className="size-5" />
                  </span>
                  <h3 className="mt-4 font-display text-lg font-bold text-forest dark:text-white">
                    {w.title}
                  </h3>
                  <p className="mt-2 text-sm leading-relaxed text-muted-foreground">
                    {w.text}
                  </p>
                </div>
              </Reveal>
            ))}
          </div>
        </div>
      </section>
  );
}
