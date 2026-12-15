"use client";
import { use, useEffect, useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { MapPin, Heart, ArrowLeft, ShieldCheck, Mail } from "lucide-react";
import toast from "react-hot-toast";
import { useSession } from "@/lib/auth-client";
import { apiFetch, money } from "@/lib/api";
import type { Equipment } from "@/lib/type";
import BookingModal from "@/components/equipment/booking-modal";
import Skeleton from "@/components/ui/skeleton";
import Avatar from "@/components/ui/avatar";
import { cn } from "cn";
import { buttonStyles } from "@/lib/ui";

export default function EquipmentDetailsPage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const { id } = use(params);
  const router = useRouter();
  const { data: session, isPending } = useSession();
  const [item, setItem] = useState<Equipment | null>(null);
  const [loading, setLoading] = useState(true);
  const [notFound, setNotFound] = useState(false);
  const [fav, setFav] = useState(false);
  const [bookingOpen, setBookingOpen] = useState(false);

  useEffect(() => {
    if (isPending) return;
    if (!session?.user) {
      router.replace(
        `/pages/log-in?redirect=${encodeURIComponent(`/equipment/${id}`)}`,
      );
      return;
    }
    void (async () => {
      try {
        const data = await apiFetch<Equipment>(`/equipment/${id}`);
        setItem(data);
        try {
          const favs =
            await apiFetch<Array<{ equipmentId: string }>>("/favorites");
          setFav(favs.some((f) => String(f.equipmentId) === String(data._id)));
        } catch {
          /* owners/admins have no favorites */
        }
      } catch {
        setNotFound(true);
      } finally {
        setLoading(false);
      }
    })();
  }, [id, session?.user, isPending, router]);

  async function toggleFav() {
    if (!item) return;
    try {
      if (fav) {
        await apiFetch(`/favorites/${item._id}`, { method: "DELETE" });
        setFav(false);
        toast.success("Removed from favorites");
      } else {
        await apiFetch("/favorites", {
          method: "POST",
          body: JSON.stringify({ equipmentId: item._id }),
        });
        setFav(true);
        toast.success("Added to favorites");
      }
    } catch (e) {
      toast.error(
        e instanceof Error ? e.message : "Could not update favorites",
      );
    }
  }

  if (loading || isPending)
    return (
      <div className="mx-auto max-w-5xl px-4 pt-36 pb-20">
        <Skeleton className="aspect-[16/9] w-full" />
        <Skeleton className="mt-6 h-10 w-2/3" />
      </div>
    );
  if (notFound || !item)
    return (
      <section className="mx-auto max-w-3xl px-4 pt-40 pb-24 text-center">
        <h1 className="heading-caps text-3xl text-forest dark:text-brand">
          Equipment Not Found
        </h1>
        <p className="mt-3 text-muted-foreground">
          This listing may not be approved yet or no longer exists.
        </p>
        <Link
          href="/equipment"
          className={cn(buttonStyles("primary"), "mt-6 inline-flex")}
        >
          Back to All Equipment
        </Link>
      </section>
    );

  const inStock = item.availableQuantity > 0;
  const ownerName = item.owner?.name || item.ownerName || "Equipment owner";
  const ownerEmail = item.owner?.email || item.ownerEmail;
  const allSpecs: Array<[string, string | undefined]> = [
    ["Category", item.category],
    ["Location", item.location],
    ["Available Quantity", String(item.availableQuantity)],
    ["Condition", item.condition],
    ["Brand", item.brand],
    ["Model", item.model],
    ["Rental Type", item.rentalType],
    ["Approval Status", item.approvalStatus],
  ];
  const specs = allSpecs.filter(([, v]) => v !== undefined && v !== "");

  return (
    <section className="mx-auto max-w-7xl px-4 pt-32 pb-20 sm:px-6 lg:px-8 lg:pt-40">
      <Link
        href="/equipment"
        className="inline-flex items-center gap-2 font-display text-xs font-bold uppercase text-forest dark:text-brand"
      >
        <ArrowLeft className="size-4" /> Back to equipment
      </Link>
      <div className="mt-6 grid gap-10 lg:grid-cols-2 lg:items-start">
        {/* Left column: image + equipment information below it */}
        <div>
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img
            src={
              item.image ||
              "https://images.pexels.com/photos/1216589/pexels-photo-1216589.jpeg?auto=compress&cs=tinysrgb&w=1200"
            }
            alt={item.name}
            className="aspect-[16/10] w-full rounded-3xl object-cover shadow-soft"
          />
          <p className="mt-4 flex items-center gap-2 text-sm text-muted-foreground">
            <ShieldCheck className="size-4 text-brand" /> Approved listing · Owner verified by RentEquip
          </p>

          {/* Equipment information — moved below the image */}
          <article className="mt-6 rounded-3xl border border-border bg-card p-6 shadow-soft dark:border-white/10">
            <h2 className="heading-caps text-xl text-forest dark:text-white">
              Equipment Information
            </h2>
            <dl className="mt-5 grid grid-cols-2 gap-x-6 gap-y-4">
              {specs.map(([k, v]) => (
                <div key={k}>
                  <dt className="text-[11px] font-bold uppercase tracking-wide text-muted-foreground">
                    {k}
                  </dt>
                  <dd className="mt-0.5 font-semibold text-forest capitalize dark:text-white">
                    {v}
                  </dd>
                </div>
              ))}
            </dl>
          </article>
        </div>

        {/* Right column: title, price, actions, terms, owner */}
        <div>
          <span className="rounded-full bg-brand/20 px-3 py-1 font-display text-[11px] font-bold uppercase tracking-wide text-forest dark:text-brand">
            {item.category}
          </span>
          <h1 className="heading-caps mt-3 text-3xl text-forest dark:text-white sm:text-4xl">
            {item.name}
          </h1>
          <p className="mt-2 flex items-center gap-1.5 text-muted-foreground">
            <MapPin className="size-4" /> {item.location}
          </p>
          <p className="mt-4">
            <span className="font-display text-3xl font-black text-forest dark:text-brand">
              {money(item.rentalPrice)}
            </span>
            <span className="text-muted-foreground">
              {" "}
              / {item.rentalType?.toLowerCase()}
            </span>
          </p>
          <p className="mt-4 leading-relaxed text-muted-foreground">
            {item.description || "No description provided by the owner."}
          </p>
          <div className="mt-6 flex flex-wrap gap-3">
            <button
              onClick={() => setBookingOpen(true)}
              disabled={!inStock}
              className="rounded-full bg-brand px-7 py-3 font-display text-sm font-bold text-forest shadow-sm transition-colors hover:bg-forest hover:text-white disabled:opacity-50 dark:hover:bg-white dark:hover:text-forest"
            >
              {inStock ? "Book now" : "Out of stock"}
            </button>
            <button
              onClick={toggleFav}
              aria-pressed={fav}
              className={cn(
                "inline-flex items-center gap-2 rounded-full border px-5 py-3 font-display text-sm font-bold transition-colors",
                fav
                  ? "border-red-500 bg-red-500 text-white"
                  : "border-border text-forest hover:bg-muted dark:text-white dark:hover:bg-white/10",
              )}
            >
              <Heart className={cn("size-4", fav && "fill-white")} />{" "}
              {fav ? "Saved" : "Save to favorites"}
            </button>
          </div>
          {item.terms && (
            <div className="mt-5 rounded-2xl bg-mist p-5 dark:bg-muted/40">
              <h2 className="font-display font-bold text-forest dark:text-white">
                Rental terms &amp; conditions
              </h2>
              <p className="mt-2 whitespace-pre-line text-sm leading-relaxed text-muted-foreground">
                {item.terms}
              </p>
            </div>
          )}

          {/* Equipment owner — separate section */}
          <article className="mt-6 rounded-3xl border border-border bg-card p-6 shadow-soft dark:border-white/10">
            <h2 className="text-[11px] font-bold uppercase tracking-wide text-muted-foreground">
              Equipment Owner
            </h2>
            <div className="mt-3 flex items-center gap-3">
              <Avatar
                src={item.owner?.image}
                name={ownerName}
                email={ownerEmail}
                className="size-12 shrink-0 text-sm"
              />
              <div className="min-w-0">
                <p className="truncate font-display font-bold text-forest dark:text-white">
                  {ownerName}
                </p>
                {ownerEmail ? (
                  <a
                    href={`mailto:${ownerEmail}`}
                    className="flex items-center gap-1.5 truncate text-sm text-muted-foreground transition-colors hover:text-brand"
                  >
                    <Mail className="size-3.5 shrink-0" /> {ownerEmail}
                  </a>
                ) : (
                  <p className="text-sm text-muted-foreground">Verified on RentEquip</p>
                )}
              </div>
            </div>
          </article>
        </div>
      </div>
      {bookingOpen && (
        <BookingModal equipment={item} onClose={() => setBookingOpen(false)} />
      )}
    </section>
  );
}
