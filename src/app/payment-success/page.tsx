"use client";
import { Suspense, useEffect, useState } from "react";
import Link from "next/link";
import { useSearchParams } from "next/navigation";
import { CheckCircle2, Loader2, XCircle } from "lucide-react";
import toast from "react-hot-toast";
import { apiFetch, fmtDate, money } from "@/lib/api";
import type { Booking } from "@/lib/type";
import { buttonStyles } from "@/lib/ui";
import { cn } from "cn";

function Inner() {
  const params = useSearchParams();
  const sessionId = params.get("session_id");
  const [booking, setBooking] = useState<Booking | null>(null);
  const [state, setState] = useState<"loading" | "paid" | "pending" | "error">(sessionId ? "loading" : "error");

  useEffect(() => {
    if (!sessionId) return;
    let tries = 0;
    const poll = async () => {
      try {
        // Find booking by checkout session via payments lookup is not exposed; poll my rentals.
        const rows = await apiFetch<Booking[]>("/bookings/my");
        const found = rows.find(b => (b as unknown as { stripeCheckoutSessionId?: string }).stripeCheckoutSessionId === sessionId);
        if (found) {
          setBooking(found);
          if (found.paymentStatus === "paid") { setState("paid"); toast.success("Payment confirmed"); return; }
        }
      } catch { /* retry */ }
      if (++tries < 12) setTimeout(poll, 2500); else setState(s => s === "loading" ? "pending" : s);
    };
    poll();
  }, [sessionId]);

  return (
    <section className="mx-auto max-w-xl px-4 pt-40 pb-24 text-center">
      {state === "loading" && <><Loader2 className="mx-auto size-12 animate-spin text-brand" /><h1 className="mt-4 font-display text-2xl font-bold text-forest dark:text-white">Verifying your payment…</h1><p className="mt-2 text-muted-foreground">We confirm bookings only after Stripe&apos;s webhook verifies payment.</p></>}
      {state === "paid" && booking && <><CheckCircle2 className="mx-auto size-14 text-brand" /><h1 className="heading-caps mt-4 text-3xl text-forest dark:text-brand">Payment Successful</h1>
        <div className="mt-6 rounded-2xl border border-border bg-card p-5 text-left shadow-soft dark:border-white/10">
          <p className="font-display font-bold text-forest dark:text-white">{booking.equipmentName}</p>
          <p className="mt-1 text-sm text-muted-foreground">{fmtDate(booking.startDate)} → {fmtDate(booking.endDate)} · Qty {booking.quantity} · {money(booking.totalAmount)}</p>
          <p className="mt-1 text-sm text-muted-foreground">Status: {booking.status} · Payment: {booking.paymentStatus}</p>
        </div>
        <Link href="/dashboard/my-rentals" className={cn(buttonStyles("primary"), "mt-6 inline-flex")}>View My Rentals</Link></>}
      {state === "pending" && <><XCircle className="mx-auto size-14 text-amber-500" /><h1 className="mt-4 font-display text-2xl font-bold text-forest dark:text-white">Payment still confirming</h1><p className="mt-2 text-muted-foreground">Stripe may take a moment. Check My Rentals shortly — your booking confirms only after webhook verification.</p><Link href="/dashboard/my-rentals" className={cn(buttonStyles("primary"), "mt-6 inline-flex")}>Go to My Rentals</Link></>}
      {state === "error" && <><XCircle className="mx-auto size-14 text-red-500" /><h1 className="mt-4 font-display text-2xl font-bold text-forest dark:text-white">Could not verify payment</h1><p className="mt-2 text-muted-foreground">Missing checkout session. Your booking is not confirmed yet.</p><Link href="/equipment" className={cn(buttonStyles("primary"), "mt-6 inline-flex")}>Browse Equipment</Link></>}
    </section>
  );
}
export default function PaymentSuccessPage() { return <Suspense><Inner /></Suspense>; }
