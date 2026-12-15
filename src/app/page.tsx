"use client";
import { useEffect, useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { motion } from "framer-motion";
import { ArrowRight, ShieldCheck, CalendarCheck, CreditCard, Truck, BadgeDollarSign, Wrench, Camera, Car, Tractor, Cpu, PartyPopper, HardHat, Star, Search, MapPin, TrendingUp, Clock, Sparkles } from "lucide-react";
import SectionHeading from "@/components/ui/section-heading";
import Reveal from "@/components/ui/reveal";
import EquipmentCard from "@/components/equipment/equipment-card";
import Skeleton from "@/components/ui/skeleton";
import { API_URL } from "@/lib/api";
import type { Equipment } from "@/lib/type";
import { buttonStyles } from "@/lib/ui";
import { cn } from "cn";

const CATS = [
  { name: "Construction Equipment", blurb: "Cranes, excavators, lifts & site gear", icon: HardHat, img: "https://images.pexels.com/photos/1216589/pexels-photo-1216589.jpeg?auto=compress&cs=tinysrgb&w=800" },
  { name: "Photography Equipment", blurb: "Cameras, lenses, lighting & rigs", icon: Camera, img: "https://images.pexels.com/photos/90946/pexels-photo-90946.jpeg?auto=compress&cs=tinysrgb&w=800" },
  { name: "Vehicles & Transportation", blurb: "Pickups, vans & work vehicles", icon: Car, img: "https://images.pexels.com/photos/305070/pexels-photo-305070.jpeg?auto=compress&cs=tinysrgb&w=800" },
  { name: "Agriculture Equipment", blurb: "Tractors & field machinery", icon: Tractor, img: "https://images.pexels.com/photos/2933243/pexels-photo-2933243.jpeg?auto=compress&cs=tinysrgb&w=800" },
  { name: "Electronics", blurb: "Projectors, audio & pro AV", icon: Cpu, img: "https://images.pexels.com/photos/205316/pexels-photo-205316.jpeg?auto=compress&cs=tinysrgb&w=800" },
  { name: "Event Equipment", blurb: "Stage, light, sound & seating", icon: PartyPopper, img: "https://images.pexels.com/photos/1190297/pexels-photo-1190297.jpeg?auto=compress&cs=tinysrgb&w=800" },
];
const REVIEWS = [
  { name: "Tanvir Hasan", role: "Site Manager, Dhaka", text: "Rented two tower cranes for a month. Availability was accurate to the unit, payment was instant, and delivery showed up on day one.", stars: 5 },
  { name: "Nusrat Jahan", role: "Wedding Photographer", text: "I book cinema cameras almost every weekend now. Prices are transparent per day and rebooking takes under a minute.", stars: 5 },
  { name: "Arif Chowdhury", role: "Equipment Owner, Chattogram", text: "Listing my excavators took ten minutes. Approvals are fast and I finally see real earnings in one dashboard.", stars: 5 },
  { name: "Sharmin Akter", role: "Events Producer", text: "Stage lighting, sound and seating for 400 guests — every item checked, verified and delivered. Zero surprises.", stars: 4 },
];
const WHY = [
  { icon: ShieldCheck, title: "Verified listings", text: "Every item is reviewed and approved before it appears publicly. No mystery gear, no surprises." },
  { icon: CalendarCheck, title: "Live, per-date availability", text: "Inventory is checked against real overlapping bookings — units can't be double-booked." },
  { icon: CreditCard, title: "Secure Stripe payments", text: "You're charged through Stripe Checkout and confirmed only after webhook verification." },
  { icon: BadgeDollarSign, title: "Affordable, transparent pricing", text: "One clear rule everywhere: Daily per day, Weekly per 7 days, Monthly per 30 days. Pick the rental period that fits your job — no hidden fees, no surprises." },
  { icon: Truck, title: "Delivery, coordinated", text: "Delivery details travel with your booking; track everything from My Rentals." },
  { icon: Clock, title: "Ready in minutes", text: "Search, book your dates, pay — most rentals are confirmed before your coffee cools." },
];
const STEPS = [
  { icon: Search, title: "Search & compare", text: "Filter by category, price, rental type and availability. Every card shows live stock." },
  { icon: CalendarCheck, title: "Book your dates", text: "Choose start/end and quantity. We verify real inventory on the server." },
  { icon: CreditCard, title: "Pay securely", text: "Stripe Checkout holds your units for 30 minutes, then confirms on payment." },
  { icon: Truck, title: "Receive & return", text: "Track your rental in your dashboard from delivery to return." },
];
const STATS = [["6", "Equipment categories"], ["30 min", "Reservation hold during payment"], ["100%", "Payments verified by Stripe webhook"], ["24/7", "Browse, book & manage online"]];

export default function Home() {
  const router = useRouter();
  const [query, setQuery] = useState("");
  const [location, setLocation] = useState("");
  const [featured, setFeatured] = useState<Equipment[]>([]);
  const [recent, setRecent] = useState<Equipment[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    (async () => {
      try {
        const [f, r] = await Promise.all([
          fetch(`${API_URL}/equipment/featured`).then(x => x.ok ? x.json() : []),
          fetch(`${API_URL}/equipment/recent?skip=6&limit=3`).then(x => x.ok ? x.json() : []),
        ]);
        setFeatured(Array.isArray(f) ? f.slice(0, 6) : []); setRecent(Array.isArray(r) ? r : []);
      } catch { /* empty states below */ } finally { setLoading(false); }
    })();
  }, []);

  function doSearch(e: React.FormEvent) {
    e.preventDefault();
    const qs = new URLSearchParams();
    if (query.trim()) qs.set("search", query.trim());
    if (location.trim()) qs.set("location", location.trim());
    router.push(`/equipment${qs.toString() ? `?${qs}` : ""}`);
  }

  return (
    <>
      {/* HERO — search-first, Hygglo/Fat Llama pattern on a BigRentz navy field */}
      <section className="relative overflow-hidden bg-night text-white">
        {/* eslint-disable-next-line @next/next/no-img-element */}
        <img src="https://images.pexels.com/photos/1216589/pexels-photo-1216589.jpeg?auto=compress&cs=tinysrgb&w=1800" alt="" aria-hidden="true" className="absolute inset-0 h-full w-full object-cover opacity-25" />
        <div className="absolute inset-0 bg-gradient-to-b from-night/70 via-night/55 to-night" aria-hidden="true" />
        <div className="relative mx-auto max-w-7xl px-4 pt-36 pb-16 sm:px-6 lg:px-8 lg:pt-44 lg:pb-20">
          <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.5 }} className="mx-auto max-w-3xl text-center">
            <span className="inline-flex items-center gap-2 rounded-full border border-white/25 bg-white/10 px-3.5 py-1.5 text-xs font-bold tracking-wide backdrop-blur"><Sparkles className="size-3.5 text-brand" /> Equipment rental marketplace</span>
            <h1 className="heading-caps mt-6 text-4xl leading-[1.08] sm:text-5xl lg:text-6xl">Rent the gear you need,<br /><span className="text-brand">only for as long as you need it</span></h1>
            <p className="mx-auto mt-5 max-w-xl text-lg leading-relaxed text-white/75">Verified equipment from trusted owners — with real-time availability and secure Stripe checkout.</p>
          </motion.div>

          {/* Search card */}
          <motion.form onSubmit={doSearch} initial={{ opacity: 0, y: 16 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.5, delay: 0.12 }} className="mx-auto mt-9 flex max-w-3xl flex-col gap-2 rounded-2xl bg-white p-2 shadow-2xl sm:flex-row sm:items-center sm:rounded-full dark:bg-card">
            <label className="flex flex-1 items-center gap-2.5 rounded-full px-3 py-1">
              <Search className="size-5 shrink-0 text-brand" />
              <span className="sr-only">What do you need?</span>
              <input value={query} onChange={e => setQuery(e.target.value)} placeholder="What do you need? e.g. excavator, camera…" className="w-full bg-transparent text-[15px] font-medium text-forest outline-none placeholder:text-muted-foreground dark:text-white" />
            </label>
            <span className="hidden h-8 w-px bg-border sm:block dark:bg-white/15" aria-hidden="true" />
            <label className="flex items-center gap-2.5 rounded-full px-3 py-1 sm:w-52">
              <MapPin className="size-5 shrink-0 text-brand" />
              <span className="sr-only">Location</span>
              <input value={location} onChange={e => setLocation(e.target.value)} placeholder="Location" className="w-full bg-transparent text-[15px] font-medium text-forest outline-none placeholder:text-muted-foreground dark:text-white" />
            </label>
            <button type="submit" className="inline-flex items-center justify-center gap-2 rounded-full bg-brand px-7 py-3 text-sm font-bold text-forest transition-colors hover:bg-forest hover:text-white dark:hover:bg-white dark:hover:text-forest">Search</button>
          </motion.form>
          <div className="mt-4 flex flex-wrap items-center justify-center gap-2 text-sm text-white/70">
            <span className="font-semibold text-white/85">Popular:</span>
            {["Tower Crane", "Canon", "Tractor", "Projector"].map(t => (
              <button key={t} onClick={() => router.push(`/equipment?search=${encodeURIComponent(t)}`)} className="rounded-full border border-white/25 px-3 py-1 text-[13px] font-medium backdrop-blur transition-colors hover:border-brand hover:text-brand">{t}</button>
            ))}
          </div>

          {/* Stats bar — BigRentz pattern */}
          <dl className="mx-auto mt-14 grid max-w-4xl grid-cols-2 gap-6 rounded-2xl border border-white/15 bg-white/5 px-6 py-6 backdrop-blur lg:grid-cols-4">
            {STATS.map(([n, l]) => (
              <div key={l} className="text-center"><dt className="sr-only">{l}</dt><dd className="font-display text-2xl font-black text-brand lg:text-3xl">{n}</dd><dd className="mt-1 text-xs leading-snug text-white/65">{l}</dd></div>
            ))}
          </dl>
        </div>
      </section>

      {/* CATEGORIES */}
      <section className="py-16 lg:py-24">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <div className="flex flex-wrap items-end justify-between gap-4">
            <SectionHeading align="left" eyebrow="Browse the catalog" title="Popular categories" subtitle="Start from a category, or search above — every listing is admin-approved." />
            <Link href="/equipment" className="hidden items-center gap-1.5 text-sm font-bold text-forest hover:text-brand dark:text-white sm:inline-flex">View all equipment <ArrowRight className="size-4" /></Link>
          </div>
          <div className="mt-10 grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
            {CATS.map((c, i) => (
              <motion.div key={c.name} initial={{ opacity: 0, y: 18 }} whileInView={{ opacity: 1, y: 0 }} viewport={{ once: true, margin: "-40px" }} transition={{ duration: 0.4, delay: i * 0.05 }}>
                <Link href={`/equipment?category=${encodeURIComponent(c.name)}`} className="group relative block overflow-hidden rounded-2xl shadow-soft">
                  <div className="aspect-[16/9]">
                    {/* eslint-disable-next-line @next/next/no-img-element */}
                    <img src={c.img} alt={c.name} className="h-full w-full object-cover transition-transform duration-500 group-hover:scale-105" loading="lazy" />
                  </div>
                  <div className="absolute inset-0 bg-gradient-to-t from-night/85 via-night/25 to-transparent" aria-hidden="true" />
                  <div className="absolute inset-x-0 bottom-0 flex items-end justify-between p-5 text-white">
                    <div>
                      <h3 className="flex items-center gap-2 font-display text-lg font-bold"><c.icon className="size-5 text-brand" /> {c.name}</h3>
                      <p className="mt-1 text-sm text-white/75">{c.blurb}</p>
                    </div>
                    <span className="grid size-9 shrink-0 place-items-center rounded-full bg-brand text-forest transition-transform group-hover:translate-x-1"><ArrowRight className="size-4" /></span>
                  </div>
                </Link>
              </motion.div>
            ))}
          </div>
        </div>
      </section>

      {/* FEATURED */}
      <section className="bg-mist py-16 dark:bg-muted/30 lg:py-24">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <SectionHeading eyebrow="Fresh on the marketplace" title="Featured equipment" subtitle="The most recently approved listings — live availability on every card." />
          {loading ? (
            <div className="mt-12 grid gap-6 sm:grid-cols-2 lg:grid-cols-3">{Array.from({ length: 6 }).map((_, i) => <Skeleton key={i} className="aspect-[16/11] w-full rounded-2xl" />)}</div>
          ) : featured.length ? (
            <motion.div initial="hidden" whileInView="show" viewport={{ once: true, margin: "-60px" }} variants={{ show: { transition: { staggerChildren: 0.06 } } }} className="mt-12 grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
              {featured.map(item => <motion.div key={item._id} variants={{ hidden: { opacity: 0, y: 16 }, show: { opacity: 1, y: 0 } }}><EquipmentCard item={item} /></motion.div>)}
            </motion.div>
          ) : <p className="mt-10 rounded-2xl border border-dashed border-border bg-card p-10 text-center text-muted-foreground">No approved equipment yet. Owners can add the first listings from their dashboard.</p>}
          <div className="mt-10 text-center"><Link href="/equipment" className={cn(buttonStyles("primary"))}>Browse all equipment <ArrowRight className="ml-1 size-4" /></Link></div>
        </div>
      </section>

      {/* TWO AUDIENCES — BigRentz split pattern */}
      <section className="py-16 lg:py-24">
        <div className="mx-auto grid max-w-7xl gap-5 px-4 sm:px-6 lg:grid-cols-2 lg:px-8">
          <Reveal>
            <div className="flex h-full flex-col rounded-3xl bg-forest p-8 text-white sm:p-10 dark:bg-card dark:ring-1 dark:ring-white/10">
              <span className="inline-flex w-fit items-center gap-2 rounded-full bg-white/10 px-3 py-1 text-xs font-bold uppercase tracking-wide text-brand"><TrendingUp className="size-3.5" /> For renters</span>
              <h3 className="heading-caps mt-5 text-2xl sm:text-3xl">Find equipment for your next job</h3>
              <p className="mt-3 flex-1 leading-relaxed text-white/70">Real per-date availability, transparent per-day/weekly/monthly pricing, and payment confirmation you can trust. No deposits lost to double-bookings.</p>
              <Link href="/equipment" className="mt-7 inline-flex w-fit items-center gap-2 rounded-full bg-brand px-6 py-3 text-sm font-bold text-forest transition-colors hover:bg-white">Start browsing <ArrowRight className="size-4" /></Link>
            </div>
          </Reveal>
          <Reveal delay={90}>
            <div className="flex h-full flex-col rounded-3xl border border-border bg-card p-8 sm:p-10 dark:border-white/10">
              <span className="inline-flex w-fit items-center gap-2 rounded-full bg-brand/15 px-3 py-1 text-xs font-bold uppercase tracking-wide text-forest dark:text-brand"><Wrench className="size-3.5" /> For owners</span>
              <h3 className="heading-caps mt-5 text-2xl text-forest sm:text-3xl dark:text-white">Turn idle equipment into income</h3>
              <p className="mt-3 flex-1 leading-relaxed text-muted-foreground">List in minutes, keep control of your fleet, and watch earnings land in one dashboard. An admin approves every listing before it goes public.</p>
              <Link href="/pages/sign-up" className="mt-7 inline-flex w-fit items-center gap-2 rounded-full bg-forest px-6 py-3 text-sm font-bold text-white transition-colors hover:bg-brand hover:text-forest dark:bg-white dark:text-forest dark:hover:bg-brand">Become an owner <ArrowRight className="size-4" /></Link>
            </div>
          </Reveal>
        </div>
      </section>

      {/* WHY */}
      <section className="py-4 pb-16 lg:pb-24">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <SectionHeading eyebrow="Built for trust" title="Why rent through RentEquip" />
          <div className="mt-12 grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
            {WHY.map((w, i) => (
              <Reveal key={w.title} delay={i * 50}>
                <div className="h-full rounded-2xl border border-border bg-card p-6 shadow-soft dark:border-white/10">
                  <span className="grid size-11 place-items-center rounded-xl bg-brand/15 text-forest dark:text-brand"><w.icon className="size-5" /></span>
                  <h3 className="mt-4 font-display text-lg font-bold text-forest dark:text-white">{w.title}</h3>
                  <p className="mt-2 text-sm leading-relaxed text-muted-foreground">{w.text}</p>
                </div>
              </Reveal>
            ))}
          </div>
        </div>
      </section>

      {/* RECENT */}
      <section className="bg-mist py-16 dark:bg-muted/30 lg:py-24">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <SectionHeading eyebrow="Just listed" title="Recently added" subtitle="Fresh approvals from verified owners across the country." />
          {loading ? <div className="mt-12 grid gap-6 sm:grid-cols-2 lg:grid-cols-3">{Array.from({ length: 3 }).map((_, i) => <Skeleton key={i} className="aspect-[16/11] w-full rounded-2xl" />)}</div>
            : recent.length ? <div className="mt-12 grid gap-6 sm:grid-cols-2 lg:grid-cols-3">{recent.slice(0, 3).map(item => <EquipmentCard key={item._id} item={item} />)}</div>
            : <p className="mt-10 text-center text-muted-foreground">New equipment will appear here once approved.</p>}
        </div>
      </section>

      {/* HOW IT WORKS */}
      <section id="how-it-works" className="py-16 lg:py-24">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <SectionHeading eyebrow="How it works" title="From search to site-ready in four steps" />
          <div className="relative mt-14 grid gap-10 sm:grid-cols-2 lg:grid-cols-4 lg:gap-6">
            <span className="absolute left-0 right-0 top-6 hidden border-t-2 border-dashed border-border lg:block dark:border-white/15" aria-hidden="true" />
            {STEPS.map((s, i) => (
              <Reveal key={s.title} delay={i * 70}>
                <div className="relative">
                  <span className="relative z-10 grid size-12 place-items-center rounded-2xl bg-forest text-brand shadow-soft dark:bg-brand dark:text-forest"><s.icon className="size-5" /></span>
                  <p className="mt-4 text-xs font-bold uppercase tracking-widest text-brand">Step {i + 1}</p>
                  <h3 className="mt-1.5 font-display text-lg font-bold text-forest dark:text-white">{s.title}</h3>
                  <p className="mt-2 text-sm leading-relaxed text-muted-foreground">{s.text}</p>
                </div>
              </Reveal>
            ))}
          </div>
        </div>
      </section>

      {/* REVIEWS */}
      <section className="bg-mist py-16 dark:bg-muted/30 lg:py-24">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <SectionHeading eyebrow="Loved by teams" title="What renters and owners say" />
          <div className="mt-12 grid gap-5 sm:grid-cols-2 lg:grid-cols-4">
            {REVIEWS.map((r, i) => (
              <Reveal key={r.name} delay={i * 70}>
              <figure className="flex h-full flex-col rounded-2xl border border-border bg-card p-6 shadow-soft dark:border-white/10">
                <div className="flex gap-0.5" aria-label={`${r.stars} out of 5 stars`}>{Array.from({ length: 5 }).map((_, i) => <Star key={i} className={cn("size-4", i < r.stars ? "fill-brand text-brand" : "text-muted-foreground/40")} />)}</div>
                <blockquote className="mt-3 flex-1 text-sm leading-relaxed text-muted-foreground">“{r.text}”</blockquote>
                <figcaption className="mt-5 flex items-center gap-3">
                  <span className="grid size-10 place-items-center rounded-full bg-forest font-display text-sm font-black text-brand dark:bg-brand dark:text-forest">{r.name.split(" ").map(x => x[0]).slice(0, 2).join("")}</span>
                  <span><span className="block font-display text-sm font-bold text-forest dark:text-white">{r.name}</span><span className="block text-xs text-muted-foreground">{r.role}</span></span>
                </figcaption>
              </figure>
              </Reveal>
            ))}
          </div>
        </div>
      </section>

      {/* CTA */}
      <section className="px-4 py-16 sm:px-6 lg:px-8 lg:py-24">
        <motion.div initial={{ opacity: 0, y: 16 }} whileInView={{ opacity: 1, y: 0 }} viewport={{ once: true }} className="relative mx-auto max-w-7xl overflow-hidden rounded-3xl bg-forest px-8 py-14 text-center text-white sm:px-12 dark:bg-card dark:ring-1 dark:ring-white/10">
          <div className="absolute -right-16 -top-16 size-64 rounded-full bg-brand/20 blur-3xl" aria-hidden="true" />
          <div className="absolute -bottom-20 -left-10 size-64 rounded-full bg-brand/10 blur-3xl" aria-hidden="true" />
          <div className="relative">
            <h2 className="heading-caps text-3xl sm:text-4xl">Have equipment sitting idle?</h2>
            <p className="mx-auto mt-3 max-w-xl text-white/70">List it in minutes, get approved, and start earning — with payment protection and a dashboard that shows every rental.</p>
            <div className="mt-8 flex flex-wrap justify-center gap-3">
              <Link href="/pages/sign-up" className={cn(buttonStyles("primary"))}>List your equipment <ArrowRight className="size-4" /></Link>
              <Link href="/how-it-works" className={cn(buttonStyles("light"))}>See how it works</Link>
            </div>
          </div>
        </motion.div>
      </section>
    </>
  );
}
