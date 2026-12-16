"use client";
import Link from "next/link";
import { motion } from "framer-motion";
import { ArrowRight } from "lucide-react";
import { buttonStyles } from "@/lib/ui";
import { cn } from "cn";

export default function CtaSection() {
  return (

      <section className="px-4 py-16 sm:px-6 lg:px-8 lg:py-24">
        <motion.div
          initial={{ opacity: 0, y: 16 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true }}
          className="relative mx-auto max-w-7xl overflow-hidden rounded-3xl bg-forest px-8 py-14 text-center text-white sm:px-12 dark:bg-card dark:ring-1 dark:ring-white/10"
        >
          <div
            className="absolute -right-16 -top-16 size-64 rounded-full bg-brand/20 blur-3xl"
            aria-hidden="true"
          />
          <div
            className="absolute -bottom-20 -left-10 size-64 rounded-full bg-brand/10 blur-3xl"
            aria-hidden="true"
          />
          <div className="relative">
            <h2 className="heading-caps text-3xl sm:text-4xl">
              Have equipment sitting idle?
            </h2>
            <p className="mx-auto mt-3 max-w-xl text-white/70">
              List it in minutes, get approved, and start earning — with payment
              protection and a dashboard that shows every rental.
            </p>
            <div className="mt-8 flex flex-wrap justify-center gap-3">
              <Link
                href="/pages/sign-up"
                className={cn(buttonStyles("primary"))}
              >
                List your equipment <ArrowRight className="size-4" />
              </Link>
              <Link href="/how-it-works" className={cn(buttonStyles("light"))}>
                See how it works
              </Link>
            </div>
          </div>
        </motion.div>
      </section>
  );
}
