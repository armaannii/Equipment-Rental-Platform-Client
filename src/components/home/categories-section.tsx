"use client";
import Link from "next/link";
import { motion } from "framer-motion";
import { ArrowRight, Camera, Car, Cpu, HardHat, PartyPopper, Tractor } from "lucide-react";
import SectionHeading from "@/components/ui/section-heading";

const CATS = [
  {
    name: "Construction Equipment",
    blurb: "Cranes, excavators, lifts & site gear",
    icon: HardHat,
    img: "https://images.pexels.com/photos/1216589/pexels-photo-1216589.jpeg?auto=compress&cs=tinysrgb&w=800",
  },
  {
    name: "Photography Equipment",
    blurb: "Cameras, lenses, lighting & rigs",
    icon: Camera,
    img: "https://images.pexels.com/photos/90946/pexels-photo-90946.jpeg?auto=compress&cs=tinysrgb&w=800",
  },
  {
    name: "Vehicles & Transportation",
    blurb: "Pickups, vans & work vehicles",
    icon: Car,
    img: "https://images.pexels.com/photos/305070/pexels-photo-305070.jpeg?auto=compress&cs=tinysrgb&w=800",
  },
  {
    name: "Agriculture Equipment",
    blurb: "Tractors & field machinery",
    icon: Tractor,
    img: "https://images.pexels.com/photos/2933243/pexels-photo-2933243.jpeg?auto=compress&cs=tinysrgb&w=800",
  },
  {
    name: "Electronics",
    blurb: "Projectors, audio & pro AV",
    icon: Cpu,
    img: "https://images.pexels.com/photos/205316/pexels-photo-205316.jpeg?auto=compress&cs=tinysrgb&w=800",
  },
  {
    name: "Event Equipment",
    blurb: "Stage, light, sound & seating",
    icon: PartyPopper,
    img: "https://images.pexels.com/photos/1190297/pexels-photo-1190297.jpeg?auto=compress&cs=tinysrgb&w=800",
  },
];

export default function CategoriesSection() {
  return (

      <section className="py-16 lg:py-24">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <div className="flex flex-wrap items-end justify-between gap-4">
            <SectionHeading
              align="left"
              eyebrow="Browse the catalog"
              title="Popular categories"
              subtitle="Start from a category, or search above — every listing is admin-approved."
            />
            <Link
              href="/equipment"
              className="hidden items-center gap-1.5 text-sm font-bold text-forest hover:text-brand dark:text-white sm:inline-flex"
            >
              View all equipment <ArrowRight className="size-4" />
            </Link>
          </div>
          <div className="mt-10 grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
            {CATS.map((c, i) => (
              <motion.div
                key={c.name}
                initial={{ opacity: 0, y: 18 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true, margin: "-40px" }}
                transition={{ duration: 0.4, delay: i * 0.05 }}
              >
                <Link
                  href={`/equipment?category=${encodeURIComponent(c.name)}`}
                  className="group relative block overflow-hidden rounded-2xl shadow-soft"
                >
                  <div className="aspect-[16/9]">
                    {/* eslint-disable-next-line @next/next/no-img-element */}
                    <img
                      src={c.img}
                      alt={c.name}
                      className="h-full w-full object-cover transition-transform duration-500 group-hover:scale-105"
                      loading="lazy"
                    />
                  </div>
                  <div
                    className="absolute inset-0 bg-gradient-to-t from-night/85 via-night/25 to-transparent"
                    aria-hidden="true"
                  />
                  <div className="absolute inset-x-0 bottom-0 flex items-end justify-between p-5 text-white">
                    <div>
                      <h3 className="flex items-center gap-2 font-display text-lg font-bold">
                        <c.icon className="size-5 text-brand" /> {c.name}
                      </h3>
                      <p className="mt-1 text-sm text-white/75">{c.blurb}</p>
                    </div>
                    <span className="grid size-9 shrink-0 place-items-center rounded-full bg-brand text-forest transition-transform group-hover:translate-x-1">
                      <ArrowRight className="size-4" />
                    </span>
                  </div>
                </Link>
              </motion.div>
            ))}
          </div>
        </div>
      </section>
  );
}
