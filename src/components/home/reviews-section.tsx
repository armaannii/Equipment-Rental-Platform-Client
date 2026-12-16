"use client";
import { Star } from "lucide-react";
import SectionHeading from "@/components/ui/section-heading";
import Reveal from "@/components/ui/reveal";
import { cn } from "cn";

const REVIEWS = [
  {
    name: "Tanvir Hasan",
    role: "Site Manager, Dhaka",
    text: "Rented two tower cranes for a month. Availability was accurate to the unit, payment was instant, and delivery showed up on day one.",
    stars: 5,
  },
  {
    name: "Nusrat Jahan",
    role: "Wedding Photographer",
    text: "I book cinema cameras almost every weekend now. Prices are transparent per day and rebooking takes under a minute.",
    stars: 5,
  },
  {
    name: "Arif Chowdhury",
    role: "Equipment Owner, Chattogram",
    text: "Listing my excavators took ten minutes. Approvals are fast and I finally see real earnings in one dashboard.",
    stars: 5,
  },
  {
    name: "Sharmin Akter",
    role: "Events Producer",
    text: "Stage lighting, sound and seating for 400 guests — every item checked, verified and delivered. Zero surprises.",
    stars: 4,
  },
];

export default function ReviewsSection() {
  return (

      <section className="bg-mist py-16 dark:bg-muted/30 lg:py-24">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <SectionHeading
            eyebrow="Loved by teams"
            title="What renters and owners say"
          />
          <div className="mt-12 grid gap-5 sm:grid-cols-2 lg:grid-cols-4">
            {REVIEWS.map((r, i) => (
              <Reveal key={r.name} delay={i * 70}>
                <figure className="flex h-full flex-col rounded-2xl border border-border bg-card p-6 shadow-soft dark:border-white/10">
                  <div
                    className="flex gap-0.5"
                    aria-label={`${r.stars} out of 5 stars`}
                  >
                    {Array.from({ length: 5 }).map((_, i) => (
                      <Star
                        key={i}
                        className={cn(
                          "size-4",
                          i < r.stars
                            ? "fill-brand text-brand"
                            : "text-muted-foreground/40",
                        )}
                      />
                    ))}
                  </div>
                  <blockquote className="mt-3 flex-1 text-sm leading-relaxed text-muted-foreground">
                    “{r.text}”
                  </blockquote>
                  <figcaption className="mt-5 flex items-center gap-3">
                    <span className="grid size-10 place-items-center rounded-full bg-forest font-display text-sm font-black text-brand dark:bg-brand dark:text-forest">
                      {r.name
                        .split(" ")
                        .map((x) => x[0])
                        .slice(0, 2)
                        .join("")}
                    </span>
                    <span>
                      <span className="block font-display text-sm font-bold text-forest dark:text-white">
                        {r.name}
                      </span>
                      <span className="block text-xs text-muted-foreground">
                        {r.role}
                      </span>
                    </span>
                  </figcaption>
                </figure>
              </Reveal>
            ))}
          </div>
        </div>
      </section>
  );
}
