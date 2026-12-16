"use client";
import { useState } from "react";
import { useRouter } from "next/navigation";
import { motion } from "framer-motion";
import { MapPin, Search, Sparkles } from "lucide-react";

const STATS = [
  ["6", "Equipment categories"],
  ["30 min", "Reservation hold during payment"],
  ["100%", "Payments verified by Stripe webhook"],
  ["24/7", "Browse, book & manage online"],
];

export default function HeroSection() {
  const router = useRouter();
  const [query, setQuery] = useState("");
  const [location, setLocation] = useState("");

  function doSearch(e: React.FormEvent) {
    e.preventDefault();
    const qs = new URLSearchParams();
    if (query.trim()) qs.set("search", query.trim());
    if (location.trim()) qs.set("location", location.trim());
    router.push(`/equipment${qs.toString() ? `?${qs}` : ""}`);
  }

  return (

      <section className="relative overflow-hidden bg-night text-white">
        {/* eslint-disable-next-line @next/next/no-img-element */}
        <img
          src="https://images.pexels.com/photos/1216589/pexels-photo-1216589.jpeg?auto=compress&cs=tinysrgb&w=1800"
          alt=""
          aria-hidden="true"
          className="absolute inset-0 h-full w-full object-cover opacity-25"
        />
        <div
          className="absolute inset-0 bg-gradient-to-b from-night/70 via-night/55 to-night"
          aria-hidden="true"
        />
        <div className="relative mx-auto max-w-7xl px-4 pt-36 pb-16 sm:px-6 lg:px-8 lg:pt-44 lg:pb-20">
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.5 }}
            className="mx-auto max-w-3xl text-center"
          >
            <span className="inline-flex items-center gap-2 rounded-full border border-white/25 bg-white/10 px-3.5 py-1.5 text-xs font-bold tracking-wide backdrop-blur">
              <Sparkles className="size-3.5 text-brand" /> Equipment rental
              marketplace
            </span>
            <h1 className="heading-caps mt-6 text-4xl leading-[1.08] sm:text-5xl lg:text-6xl">
              Rent the gear you need,
              <br />
              <span className="text-brand">
                only for as long as you need it
              </span>
            </h1>
            <p className="mx-auto mt-5 max-w-xl text-lg leading-relaxed text-white/75">
              Verified equipment from trusted owners — with real-time
              availability and secure Stripe checkout.
            </p>
          </motion.div>

          {/* Search card */}
          <motion.form
            onSubmit={doSearch}
            initial={{ opacity: 0, y: 16 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.5, delay: 0.12 }}
            className="mx-auto mt-9 flex max-w-3xl flex-col gap-2 rounded-2xl bg-white p-2 shadow-2xl sm:flex-row sm:items-center sm:rounded-full dark:bg-card"
          >
            <label className="flex flex-1 items-center gap-2.5 rounded-full px-3 py-1">
              <Search className="size-5 shrink-0 text-brand" />
              <span className="sr-only">What do you need?</span>
              <input
                value={query}
                onChange={(e) => setQuery(e.target.value)}
                placeholder="What do you need? e.g. excavator, camera…"
                className="w-full bg-transparent text-[15px] font-medium text-forest outline-none placeholder:text-muted-foreground dark:text-white"
              />
            </label>
            <span
              className="hidden h-8 w-px bg-border sm:block dark:bg-white/15"
              aria-hidden="true"
            />
            <label className="flex items-center gap-2.5 rounded-full px-3 py-1 sm:w-52">
              <MapPin className="size-5 shrink-0 text-brand" />
              <span className="sr-only">Location</span>
              <input
                value={location}
                onChange={(e) => setLocation(e.target.value)}
                placeholder="Location"
                className="w-full bg-transparent text-[15px] font-medium text-forest outline-none placeholder:text-muted-foreground dark:text-white"
              />
            </label>
            <button
              type="submit"
              className="inline-flex items-center justify-center gap-2 rounded-full bg-brand px-7 py-3 text-sm font-bold text-forest transition-colors hover:bg-forest hover:text-white dark:hover:bg-white dark:hover:text-forest"
            >
              Search
            </button>
          </motion.form>
          <div className="mt-4 flex flex-wrap items-center justify-center gap-2 text-sm text-white/70">
            <span className="font-semibold text-white/85">Popular:</span>
            {["Tower Crane", "Canon", "Tractor", "Projector"].map((t) => (
              <button
                key={t}
                onClick={() =>
                  router.push(`/equipment?search=${encodeURIComponent(t)}`)
                }
                className="rounded-full border border-white/25 px-3 py-1 text-[13px] font-medium backdrop-blur transition-colors hover:border-brand hover:text-brand"
              >
                {t}
              </button>
            ))}
          </div>

          {/* Stats bar — BigRentz pattern */}
          <dl className="mx-auto mt-14 grid max-w-4xl grid-cols-2 gap-6 rounded-2xl border border-white/15 bg-white/5 px-6 py-6 backdrop-blur lg:grid-cols-4">
            {STATS.map(([n, l]) => (
              <div key={l} className="text-center">
                <dt className="sr-only">{l}</dt>
                <dd className="font-display text-2xl font-black text-brand lg:text-3xl">
                  {n}
                </dd>
                <dd className="mt-1 text-xs leading-snug text-white/65">{l}</dd>
              </div>
            ))}
          </dl>
        </div>
      </section>
  );
}
