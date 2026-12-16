"use client";
import SectionHeading from "@/components/ui/section-heading";
import EquipmentCard from "@/components/equipment/equipment-card";
import Skeleton from "@/components/ui/skeleton";
import type { Equipment } from "@/lib/type";

export default function RecentEquipmentSection({ recent, loading }: { recent: Equipment[]; loading: boolean }) {
  return (

      <section className="bg-mist py-16 dark:bg-muted/30 lg:py-24">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <SectionHeading
            eyebrow="Just listed"
            title="Recently added"
            subtitle="Fresh approvals from verified owners across the country."
          />
          {loading ? (
            <div className="mt-12 grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
              {Array.from({ length: 3 }).map((_, i) => (
                <Skeleton
                  key={i}
                  className="aspect-[16/11] w-full rounded-2xl"
                />
              ))}
            </div>
          ) : recent.length ? (
            <div className="mt-12 grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
              {recent.slice(0, 3).map((item) => (
                <EquipmentCard key={item._id} item={item} />
              ))}
            </div>
          ) : (
            <p className="mt-10 text-center text-muted-foreground">
              New equipment will appear here once approved.
            </p>
          )}
        </div>
      </section>
  );
}
