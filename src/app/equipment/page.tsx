"use client";
import { Suspense, useEffect, useState } from "react";
import { useSearchParams } from "next/navigation";
import { Search, RotateCcw } from "lucide-react";
import EquipmentCard from "@/components/equipment/equipment-card";
import Skeleton from "@/components/ui/skeleton";
import { API_URL } from "@/lib/api";
import { CATEGORIES, RENTAL_TYPES, type Equipment } from "@/lib/type";

function Explorer() {
  const params = useSearchParams();
  const [items, setItems] = useState<Equipment[]>([]);
  const [loading, setLoading] = useState(true);
  const [page, setPage] = useState(1);
  const [totalPages, setTotalPages] = useState(1);
  const [total, setTotal] = useState(0);
  const [search, setSearch] = useState(params.get("search") || "");
  const [location, setLocation] = useState(params.get("location") || "");
  const [category, setCategory] = useState(params.get("category") || "");
  const [rentalType, setRentalType] = useState("");
  const [availability, setAvailability] = useState("");
  const [minPrice, setMinPrice] = useState("");
  const [maxPrice, setMaxPrice] = useState("");
  const [sort, setSort] = useState("recent");

  useEffect(() => {
    let cancelled = false;
    const qs = new URLSearchParams({ page: String(page), limit: "9", sort });
    if (search) qs.set("search", search);
    if (location) qs.set("location", location);
    if (category) qs.set("category", category);
    if (rentalType) qs.set("rentalType", rentalType);
    if (availability) qs.set("availability", availability);
    if (minPrice) qs.set("minPrice", minPrice);
    if (maxPrice) qs.set("maxPrice", maxPrice);
    fetch(`${API_URL}/equipment?${qs}`)
      .then((r) => r.json())
      .then((d) => {
        if (!cancelled) {
          setItems(d.items || []);
          setTotalPages(d.totalPages || 1);
          setTotal(d.total || 0);
        }
      })
      .catch(() => {
        if (!cancelled) {
          setItems([]);
          setTotal(0);
        }
      })
      .finally(() => {
        if (!cancelled) setLoading(false);
      });
    return () => {
      cancelled = true;
    };
  }, [
    page,
    search,
    location,
    category,
    rentalType,
    availability,
    minPrice,
    maxPrice,
    sort,
  ]);

  const reset = () => {
    setLoading(true);
    setSearch("");
    setLocation("");
    setCategory("");
    setRentalType("");
    setAvailability("");
    setMinPrice("");
    setMaxPrice("");
    setSort("recent");
    setPage(1);
  };
  const inputCls =
    "h-11 w-full rounded-xl border border-input bg-white px-3.5 text-sm text-forest outline-none transition-shadow focus:ring-2 focus:ring-brand/50 dark:bg-transparent dark:text-white";
  const upd = (fn: (v: string) => void) => (v: string) => {
    fn(v);
    setPage(1);
    setLoading(true);
  };

  return (
    <section className="mx-auto max-w-7xl px-4 pt-32 pb-20 sm:px-6 lg:px-8 lg:pt-40">
      <h1 className="heading-caps text-3xl text-forest dark:text-white sm:text-4xl">
        All equipment
      </h1>
      <p className="mt-2 text-muted-foreground">
        {total} approved item(s) available to rent.
      </p>

      <div className="mt-8 grid gap-3 rounded-2xl border border-border bg-card p-4 shadow-soft md:grid-cols-4">
        <label className="relative md:col-span-2">
          <Search className="absolute left-3 top-1/2 size-4 -translate-y-1/2 text-muted-foreground" />
          <input
            value={search}
            onChange={(e) => upd(setSearch)(e.target.value)}
            placeholder="Search by name or category…"
            className={`${inputCls} pl-9`}
            aria-label="Search equipment"
          />
        </label>
        <input
          value={location}
          onChange={(e) => upd(setLocation)(e.target.value)}
          placeholder="Location…"
          className={inputCls}
          aria-label="Filter by location"
        />
        <select
          value={category}
          onChange={(e) => upd(setCategory)(e.target.value)}
          className={inputCls}
          aria-label="Category"
        >
          <option value="">All Categories</option>
          {CATEGORIES.map((c) => (
            <option key={c} value={c}>
              {c}
            </option>
          ))}
        </select>
        <select
          value={rentalType}
          onChange={(e) => upd(setRentalType)(e.target.value)}
          className={inputCls}
          aria-label="Rental type"
        >
          <option value="">All Rental Types</option>
          {RENTAL_TYPES.map((c) => (
            <option key={c} value={c}>
              {c}
            </option>
          ))}
        </select>
        <input
          type="number"
          min="0"
          value={minPrice}
          onChange={(e) => upd(setMinPrice)(e.target.value)}
          placeholder="Min price"
          className={inputCls}
          aria-label="Minimum price"
        />
        <input
          type="number"
          min="0"
          value={maxPrice}
          onChange={(e) => upd(setMaxPrice)(e.target.value)}
          placeholder="Max price"
          className={inputCls}
          aria-label="Maximum price"
        />
        <select
          value={availability}
          onChange={(e) => upd(setAvailability)(e.target.value)}
          className={inputCls}
          aria-label="Availability"
        >
          <option value="">Any Availability</option>
          <option value="available">Available only</option>
          <option value="soldout">Out of stock</option>
        </select>
        <select
          value={sort}
          onChange={(e) => upd(setSort)(e.target.value)}
          className={inputCls}
          aria-label="Sort by"
        >
          <option value="recent">Recently Added</option>
          <option value="price-asc">Price: Low to High</option>
          <option value="price-desc">Price: High to Low</option>
        </select>
        <button
          onClick={reset}
          className="inline-flex h-11 items-center justify-center gap-2 rounded-xl border border-border font-display text-xs font-bold uppercase text-forest transition-colors hover:bg-muted dark:text-white dark:hover:bg-white/10"
        >
          <RotateCcw className="size-4" /> Reset filters
        </button>
      </div>

      {loading ? (
        <div
          className="mt-10 grid gap-6 sm:grid-cols-2 lg:grid-cols-3"
          aria-busy="true"
        >
          {Array.from({ length: 6 }).map((_, i) => (
            <Skeleton key={i} className="aspect-[16/11] w-full rounded-2xl" />
          ))}
        </div>
      ) : items.length ? (
        <div className="mt-10 grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
          {items.map((item) => (
            <EquipmentCard key={item._id} item={item} />
          ))}
        </div>
      ) : (
        <div className="mt-10 rounded-2xl border border-dashed border-border bg-card p-14 text-center">
          <p className="font-display text-xl font-bold text-forest dark:text-brand">
            No equipment found
          </p>
          <p className="mt-2 text-sm text-muted-foreground">
            Try a different search term or reset the filters.
          </p>
          <button
            onClick={reset}
            className="mt-5 rounded-full bg-brand px-5 py-2.5 font-display text-xs font-bold uppercase text-forest transition-colors hover:bg-forest hover:text-white"
          >
            Reset filters
          </button>
        </div>
      )}

      {totalPages > 1 && (
        <div className="mt-12 flex items-center justify-center gap-3">
          <button
            disabled={page <= 1}
            onClick={() => {
              setPage((p) => p - 1);
              setLoading(true);
            }}
            className="rounded-full border border-border px-5 py-2.5 font-display text-xs font-bold uppercase text-forest disabled:opacity-40 dark:text-white"
          >
            Previous
          </button>
          <span className="text-sm text-muted-foreground">
            Page {page} of {totalPages}
          </span>
          <button
            disabled={page >= totalPages}
            onClick={() => {
              setPage((p) => p + 1);
              setLoading(true);
            }}
            className="rounded-full border border-border px-5 py-2.5 font-display text-xs font-bold uppercase text-forest disabled:opacity-40 dark:text-white"
          >
            Next
          </button>
        </div>
      )}
    </section>
  );
}
export default function AllEquipmentPage() {
  return (
    <Suspense fallback={<div className="pt-40" />}>
      <Explorer />
    </Suspense>
  );
}
