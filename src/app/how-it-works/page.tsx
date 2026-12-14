import Link from "next/link";
import { Search, CalendarCheck, CreditCard, Truck } from "lucide-react";
import { buttonStyles } from "@/lib/ui";
import { cn } from "cn";
const STEPS = [
  { icon: Search, title: "1. Browse & filter", text: "Search approved equipment by name or location. Filter by category, rental type, price range and availability; sort by price or newest. All filtering happens on the server with pagination." },
  { icon: CalendarCheck, title: "2. Book dates & quantity", text: "Pick a half-open date interval [start, end) in UTC. Daily = per day, Weekly = per 7 days, Monthly = per 30 days — partial periods round up. The server recomputes the total from MongoDB." },
  { icon: CreditCard, title: "3. Pay via Stripe Checkout", text: "A pending_payment reservation holds your units for 30 minutes. Only a signature-verified Stripe webhook marks the booking paid and confirmed — expiring or failed checkouts release the hold." },
  { icon: Truck, title: "4. Receive, use, return", text: "Track everything in My Rentals. Owners start and complete rentals from their dashboard; admins monitor all rentals and payment records (session & payment-intent IDs)." },
];
export default function HowItWorksPage() {
  return (
    <section className="mx-auto max-w-5xl px-4 pt-36 pb-20 sm:px-6 lg:pt-44">
      <h1 className="heading-caps text-3xl text-forest dark:text-white sm:text-4xl">How It Works</h1>
      <div className="mt-10 space-y-6">
        {STEPS.map(s => (
          <div key={s.title} className="flex gap-5 rounded-3xl border border-border bg-card p-6 shadow-soft dark:border-white/10">
            <s.icon className="size-9 shrink-0 text-brand" />
            <div><h2 className="font-display text-lg font-bold text-forest dark:text-white">{s.title}</h2><p className="mt-2 leading-relaxed text-muted-foreground">{s.text}</p></div>
          </div>
        ))}
      </div>
      <p className="mt-8 text-muted-foreground">Availability uses a sweep-line over overlapping bookings: available = total quantity − maximum simultaneously reserved quantity. Concurrent requests are guarded with a MongoDB transaction (Atlas/replica set) or re-validation with rollback on standalone MongoDB.</p>
      <Link href="/equipment" className={cn(buttonStyles("primary"), "mt-8 inline-flex")}>Explore Equipment</Link>
    </section>
  );
}
