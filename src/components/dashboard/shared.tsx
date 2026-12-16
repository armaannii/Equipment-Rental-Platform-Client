"use client";
import type { ReactNode } from "react";
import { cn } from "cn";
import { money } from "@/lib/api";

export function StatCard({ label, value, hint }: { label: string; value: ReactNode; hint?: string }) {
  return (
    <div className="rounded-2xl border border-border bg-card p-5 shadow-soft dark:border-white/10">
      <p className="font-display text-[11px] font-bold uppercase tracking-wide text-muted-foreground">{label}</p>
      <p className="mt-2 font-display text-3xl font-black text-forest dark:text-white">{value}</p>
      {hint && <p className="mt-1 text-xs text-muted-foreground">{hint}</p>}
    </div>
  );
}

export function MonthlyChart({ data }: { data?: Array<{ month: string; bookings: number; revenue: number }> }) {
  if (!data?.length) return <p className="text-sm text-muted-foreground">No monthly data yet.</p>;
  const maxB = Math.max(1, ...data.map(d => d.bookings));
  const maxR = Math.max(1, ...data.map(d => d.revenue));
  return (
    <div>
      <div className="flex h-40 items-end gap-3" role="img" aria-label="Monthly bookings and revenue chart">
        {data.map(d => (
          <div key={d.month} className="flex flex-1 flex-col items-center gap-1.5">
            <span className="text-[10px] font-bold text-forest dark:text-brand">{d.bookings}</span>
            <div className="w-full bg-brand transition-all" style={{ height: `${Math.max(4, (d.bookings / maxB) * 110)}px`, border: "2px solid var(--forest)" }} title={`${d.month}: ${d.bookings} bookings, ${money(d.revenue)}`} />
            <span className="text-[10px] text-muted-foreground">{d.month}</span>
          </div>
        ))}
      </div>
      <div className="mt-4 grid grid-cols-3 gap-2 text-center text-xs text-muted-foreground sm:grid-cols-6">
        {data.map(d => <div key={d.month}><p className="font-bold text-forest dark:text-white">{d.month}</p><p>{money(d.revenue)} rev</p></div>)}
      </div>
      <p className="mt-2 text-[11px] text-muted-foreground">Bars = bookings (max {maxB}); revenue max {money(maxR)}. Hover a bar for details.</p>
    </div>
  );
}

const BADGE_LABELS: Record<string, string> = {
  pending_payment: "Pending Payment",
  pending_approval: "Pending Approval",
  refund_pending: "Refund Processing",
  refunded: "Refunded",
};

export function Badge({ value }: { value?: string }) {
  const v = (value || "").toLowerCase();
  const cls = v === "paid" || v === "approved" || v === "confirmed" || v === "completed" || v === "active"
    ? "bg-brand text-forest"
    : v === "pending" || v === "pending_payment" || v === "pending_approval" || v === "refund_pending"
    ? "bg-amber-300 text-forest"
    : v === "rejected" || v === "cancelled" || v === "failed" || v === "expired"
    ? "bg-red-500 text-white"
    : v === "refunded"
      ? "bg-mist text-forest dark:bg-muted dark:text-white"
      : "bg-mist text-forest dark:bg-muted dark:text-white";
  return <span className={cn("inline-block px-2 py-0.5 font-display text-[10px] font-bold uppercase", cls)}>{BADGE_LABELS[v] || value || "—"}</span>;
}

export const inputCls = "h-11 w-full rounded-xl border border-input bg-white px-3.5 text-sm text-forest outline-none focus:ring-2 focus:ring-brand/50 dark:bg-transparent dark:text-white";
export const lblCls = "font-display text-[13px] font-bold text-forest dark:text-white";
export const btnSm = "rounded-full bg-forest px-3.5 py-1.5 font-display text-[11px] font-bold uppercase text-white transition-colors hover:bg-brand hover:text-forest disabled:opacity-50 disabled:pointer-events-none dark:bg-white dark:text-forest dark:hover:bg-brand";
export const btnDanger = "rounded-full border border-red-200 px-3.5 py-1.5 font-display text-[11px] font-bold uppercase text-red-600 transition-colors hover:bg-red-500 hover:text-white disabled:opacity-50 disabled:pointer-events-none dark:border-red-900";

export function Empty({ title, text }: { title: string; text: string }) {
  return <div className="rounded-2xl border border-dashed border-border bg-card p-10 text-center"><p className="font-display text-lg font-bold text-forest dark:text-brand">{title}</p><p className="mt-1 text-sm text-muted-foreground">{text}</p></div>;
}
export function TableWrap({ children }: { children: ReactNode }) {
  return <div className="overflow-x-auto rounded-2xl border border-border bg-card shadow-soft dark:border-white/10"><table className="w-full min-w-[720px] text-left text-sm">{children}</table></div>;
}
export const thCls = "border-b border-border bg-mist px-4 py-3 font-display text-[11px] font-bold uppercase tracking-wide text-muted-foreground dark:bg-muted/50 dark:text-white/80";
export const tdCls = "border-b border-forest/10 px-4 py-3 dark:border-white/10 dark:text-white";
