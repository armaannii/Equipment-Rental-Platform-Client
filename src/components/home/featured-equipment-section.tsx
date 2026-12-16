"use client";
import Link from "next/link";
import { motion } from "framer-motion";
import { ArrowRight } from "lucide-react";
import SectionHeading from "@/components/ui/section-heading";
import EquipmentCard from "@/components/equipment/equipment-card";
import Skeleton from "@/components/ui/skeleton";
import type { Equipment } from "@/lib/type";
import { buttonStyles } from "@/lib/ui";
import { cn } from "cn";

export default function FeaturedEquipmentSection({ featured, loading }: { featured: Equipment[]; loading: boolean }) {
  return (

      <section className="bg-mist py-16 dark:bg-muted/30 lg:py-24">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <SectionHeading
            eyebrow="Fresh on the marketplace"
            title="Featured equipment"
            subtitle="The most recently approved listings — live availability on every card."
          />
          {loading ? (
            <div className="mt-12 grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
              {Array.from({ length: 6 }).map((_, i) => (
                <Skeleton
                  key={i}
                  className="aspect-[16/11] w-full rounded-2xl"
                />
              ))}
            </div>
          ) : featured.length ? (
            <motion.div
              initial="hidden"
              whileInView="show"
              viewport={{ once: true, margin: "-60px" }}
              variants={{ show: { transition: { staggerChildren: 0.06 } } }}
              className="mt-12 grid gap-6 sm:grid-cols-2 lg:grid-cols-3"
            >
              {featured.map((item) => (
                <motion.div
                  key={item._id}
                  variants={{
                    hidden: { opacity: 0, y: 16 },
                    show: { opacity: 1, y: 0 },
                  }}
                >
                  <EquipmentCard item={item} />
                </motion.div>
              ))}
            </motion.div>
          ) : (
            <p className="mt-10 rounded-2xl border border-dashed border-border bg-card p-10 text-center text-muted-foreground">
              No approved equipment yet. Owners can add the first listings from
              their dashboard.
            </p>
          )}
          <div className="mt-10 text-center">
            <Link href="/equipment" className={cn(buttonStyles("primary"))}>
              Browse all equipment <ArrowRight className="ml-1 size-4" />
            </Link>
          </div>
        </div>
      </section>
  );
}
