import Link from "next/link";
import { MapPin, ArrowRight } from "lucide-react";
import type { Equipment } from "@/lib/type";
import { money } from "@/lib/api";
import { cn } from "cn";

/**
 * Marketplace product card (Fat Llama / Hygglo pattern): photo, category +
 * live availability, name, location, prominent per-period price, details CTA.
 */
export default function EquipmentCard({ item }: { item: Equipment }) {
  const inStock = item.availableQuantity > 0;
  return (
    <article className="group flex h-full flex-col overflow-hidden rounded-2xl border border-border bg-card shadow-soft transition-all duration-300 hover:-translate-y-1 hover:shadow-xl dark:border-white/10">
      <div className="relative aspect-[16/10] overflow-hidden bg-muted">
        {/* eslint-disable-next-line @next/next/no-img-element */}
        <img
          src={
            item.image ||
            "https://images.pexels.com/photos/1216589/pexels-photo-1216589.jpeg?auto=compress&cs=tinysrgb&w=900"
          }
          alt={item.name}
          className="h-full w-full object-cover transition-transform duration-500 group-hover:scale-105"
          loading="lazy"
        />
        <span className="absolute left-3 top-3 rounded-full bg-white/92 px-2.5 py-1 text-[11px] font-bold text-forest backdrop-blur">
          {item.category}
        </span>
        <span
          className={cn(
            "absolute right-3 top-3 inline-flex items-center gap-1.5 rounded-full px-2.5 py-1 text-[11px] font-bold backdrop-blur",
            inStock ? "bg-forest/85 text-white" : "bg-red-600/90 text-white",
          )}
        >
          <span
            className={cn(
              "size-1.5 rounded-full",
              inStock ? "bg-emerald-400" : "bg-white",
            )}
          />
          {inStock ? `${item.availableQuantity} available` : "Out of stock"}
        </span>
      </div>
      <div className="flex flex-1 flex-col p-5">
        <h3 className="line-clamp-1 font-display text-[17px] font-bold text-forest dark:text-white">
          {item.name}
        </h3>
        <p className="mt-1.5 flex items-center gap-1.5 text-sm text-muted-foreground">
          <MapPin size={14} className="text-brand" />{" "}
          {item.location || "Location TBA"}
          {item.brand ? <span>· {item.brand}</span> : null}
        </p>
        <div className="mt-auto flex items-end justify-between pt-5">
          <p>
            <span className="font-display text-[22px] font-black leading-none text-forest dark:text-white">
              {money(item.rentalPrice)}
            </span>
            <span className="text-sm text-muted-foreground">
              {" "}
              / {item.rentalType?.toLowerCase()}
            </span>
          </p>
          <Link
            href={`/equipment/${item._id}`}
            className="inline-flex items-center gap-1.5 rounded-full bg-forest px-4 py-2 text-[13px] font-bold text-white transition-colors hover:bg-brand hover:text-forest dark:bg-white dark:text-forest dark:hover:bg-brand"
          >
            Details{" "}
            <ArrowRight className="size-3.5 transition-transform group-hover:translate-x-0.5" />
          </Link>
        </div>
      </div>
    </article>
  );
}
