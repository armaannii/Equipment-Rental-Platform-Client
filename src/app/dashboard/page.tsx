"use client";
import { useEffect, useState } from "react";
import { apiFetch, money } from "@/lib/api";
import { StatCard, MonthlyChart } from "@/components/dashboard/shared";
import Skeleton from "@/components/ui/skeleton";

type Stats = Record<string, number | string>;
type Monthly = Array<{ month: string; bookings: number; revenue: number }>;

export default function DashboardOverview() {
  const [me, setMe] = useState<{ role: string } | null>(null);
  const [stats, setStats] = useState<Stats>({});
  const [monthly, setMonthly] = useState<Monthly>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    (async () => {
      try {
        const u = await apiFetch<{ role: string }>("/users/me");
        setMe(u);
        const ep =
          u.role === "admin"
            ? "/analytics/admin"
            : u.role === "owner"
              ? "/analytics/owner"
              : "/analytics/customer";
        const s = await apiFetch<Stats & { monthly?: Monthly }>(ep);
        setMonthly(s.monthly || []);
        setStats(s);
      } catch {
        /* show zeros */
      } finally {
        setLoading(false);
      }
    })();
  }, []);

  if (loading)
    return (
      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
        {Array.from({ length: 4 }).map((_, i) => (
          <Skeleton key={i} className="h-32 w-full" />
        ))}
      </div>
    );
  const role = me?.role || "customer";
  const n = (k: string) => Number(stats[k] || 0);
  const cards: Array<[string, string | number]> =
    role === "admin"
      ? [
          ["Total Users", n("totalUsers")],
          ["Total Equipment", n("totalEquipment")],
          ["Total Bookings", n("totalBookings")],
          ["Pending Approvals", n("pendingApprovals")],
          ["Active Rentals", n("activeRentals")],
          ["Completed Rentals", n("completedRentals")],
          ["Total Revenue", money(n("totalRevenue"))],
        ]
      : role === "owner"
        ? [
            ["Total Listed Equipment", n("totalListings")],
            ["Approved", n("approved")],
            ["Pending", n("pending")],
            ["Rejected", n("rejected")],
            ["Total Bookings", n("totalBookings")],
            ["Active Rentals", n("activeRentals")],
            ["Completed Rentals", n("completedRentals")],
            ["Total Earnings", money(n("totalEarnings"))],
            ["Monthly Earnings", money(n("monthlyEarnings"))],
          ]
        : [
            ["My Rentals", n("totalRentals")],
            ["Active Rentals", n("activeRentals")],
            ["Completed Rentals", n("completedRentals")],
            ["Total Spent", money(n("totalSpent"))],
            ["Favorites", n("favorites")],
          ];

  return (
    <div className="space-y-6">
      <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
        {cards.map(([l, v]) => (
          <StatCard
            key={l}
            label={l}
            value={v}
            hint={
              l.includes("Revenue") || l.includes("Earnings")
                ? "Paid bookings only (paymentStatus = paid)"
                : undefined
            }
          />
        ))}
      </div>
      <section className="rounded-2xl border border-border bg-card p-6 shadow-soft dark:border-white/10">
        <h2 className="font-display text-lg font-bold uppercase text-forest dark:text-white">
          Monthly Bookings &amp; Revenue
        </h2>
        <p className="mb-4 text-xs text-muted-foreground">
          Last 6 months from real MongoDB booking records.
        </p>
        <MonthlyChart data={monthly} />
      </section>
    </div>
  );
}
