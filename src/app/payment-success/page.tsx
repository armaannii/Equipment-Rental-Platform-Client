"use client";
import { Suspense, useEffect, useRef, useState } from "react";
import Link from "next/link";
import { useSearchParams } from "next/navigation";
import { CheckCircle2, Loader2, XCircle, ShieldCheck } from "lucide-react";
import toast from "react-hot-toast";
import { apiFetch, fmtDate, money } from "@/lib/api";
import type { Booking } from "@/lib/type";
import { buttonStyles } from "@/lib/ui";
import { cn } from "cn";

type State = "verifying" | "paid" | "pending" | "error";

function Inner() {
  const params = useSearchParams();
  const sessionId = params.get("session_id");
  const [booking, setBooking] = useState<Booking | null>(null);
  const [state, setState] = useState<State>(sessionId ? "verifying" : "error");
  const toastedRef = useRef(false);

  useEffect(() => {
    if (!sessionId) return;

    // Let the user know right away that payment succeeded and the booking is
    // being processed. It is only marked paid/confirmed server-side once
    // Stripe's signed webhook has been verified (see polling below) — the
    // toast/polling here never marks anything paid by themselves.
    if (!toastedRef.current) {
      toastedRef.current = true;
      toast.success(
        "Payment successful! Your booking is being processed — it will be confirmed once your payment is verified through the Stripe webhook.",
        { id: "payment-success", duration: 5000 },
      );
    }

    let cancelled = false;
    let tries = 0;
    let timer: ReturnType<typeof setTimeout>;
    const poll = async () => {
      try {
        const rows = await apiFetch<Booking[]>("/bookings/my");
        if (cancelled) return;
        const found = rows.find(
          (b) => (b as unknown as { stripeCheckoutSessionId?: string }).stripeCheckoutSessionId === sessionId,
        );
        if (found) {
          setBooking(found);
          if (found.paymentStatus === "paid") {
            setState("paid");
            return;
          }
        }
      } catch {
        /* retry until timeout */
      }
      if (cancelled) return;
      if (++tries < 12) {
        timer = setTimeout(poll, 2500);
      } else {
        setState((s) => (s === "verifying" ? "pending" : s));
      }
    };
    poll();
    return () => {
      cancelled = true;
      clearTimeout(timer);
    };
  }, [sessionId]);

  const detailRow = (label: string, value: React.ReactNode) => (
    <div className="flex items-center justify-between gap-4 py-2.5">
      <dt className="text-sm text-muted-foreground">{label}</dt>
      <dd className="text-right font-semibold text-forest dark:text-white">{value}</dd>
    </div>
  );

  return (
    <section className="mx-auto max-w-xl px-4 pt-40 pb-24 text-center">
      {state === "verifying" && (
        <>
          <Loader2 className="mx-auto size-12 animate-spin text-brand" />
          <h1 className="mt-4 font-display text-2xl font-bold text-forest dark:text-white">Verifying Payment with Stripe…</h1>
          <p className="mt-2 text-muted-foreground">
            Please wait while we confirm your transaction and reserve your equipment.
          </p>
        </>
      )}

      {state === "paid" && booking && (
        <>
          <CheckCircle2 className="mx-auto size-14 text-emerald-500" />
          <p className="mt-4 text-[11px] font-bold tracking-[0.2em] text-emerald-600 uppercase dark:text-emerald-400">
            Payment Confirmed
          </p>
          <h1 className="heading-caps mt-2 text-3xl text-forest dark:text-brand">Booking Reserved Successfully!</h1>
          <p className="mt-3 leading-relaxed text-muted-foreground">
            Your payment has been processed and equipment reserved. The owner will confirm and prepare your order.
          </p>
          <dl className="mt-6 divide-y divide-border rounded-2xl border border-border bg-card px-5 py-2 text-left shadow-soft dark:divide-white/10 dark:border-white/10">
            <div className="flex items-center justify-between gap-4 py-2.5">
              <dt className="text-sm text-muted-foreground">Booking ID</dt>
              <dd className="max-w-[60%] font-mono text-xs font-semibold break-all text-forest dark:text-white">{booking._id}</dd>
            </div>
            {detailRow("Equipment", booking.equipmentName || "Equipment")}
            {detailRow("Rental Duration", `${fmtDate(booking.startDate)} → ${fmtDate(booking.endDate)}`)}
            {detailRow("Quantity Reserved", `${booking.quantity} unit${booking.quantity === 1 ? "" : "s"}`)}
            {detailRow(
              "Payment Status",
              <span className="font-bold text-emerald-600 uppercase dark:text-emerald-400">Paid via Stripe</span>,
            )}
            {detailRow("Booking Status", booking.status === "pending_approval" ? "Pending owner confirmation" : booking.status)}
            <div className="flex items-center justify-between gap-4 py-2.5">
              <dt className="text-sm text-muted-foreground">Total Paid</dt>
              <dd className="font-display text-lg font-black text-forest dark:text-brand">{money(booking.totalAmount)}</dd>
            </div>
          </dl>
          <p className="mt-4 inline-flex items-center gap-1.5 text-xs text-muted-foreground">
            <ShieldCheck className="size-3.5 text-emerald-500" /> Guaranteed rental booking backed by RentEquip customer protection
          </p>
          <div className="mt-6 flex flex-wrap justify-center gap-3">
            <Link href="/dashboard/my-rentals" className={cn(buttonStyles("primary"))}>Go to My Rentals</Link>
            <Link href="/equipment" className={cn(buttonStyles("outline"))}>Browse More Equipment</Link>
          </div>
        </>
      )}

      {state === "pending" && (
        <>
          <Loader2 className="mx-auto size-12 text-brand" />
          <h1 className="mt-4 font-display text-2xl font-bold text-forest dark:text-white">Payment received — still verifying</h1>
          <p className="mt-2 leading-relaxed text-muted-foreground">
            Stripe&apos;s webhook hasn&apos;t confirmed your payment yet. Your booking will update automatically
            once it&apos;s verified — check My Rentals shortly.
          </p>
          <div className="mt-6 flex flex-wrap justify-center gap-3">
            <Link href="/dashboard/my-rentals" className={cn(buttonStyles("primary"))}>Go to My Rentals</Link>
            <Link href="/equipment" className={cn(buttonStyles("outline"))}>Browse More Equipment</Link>
          </div>
        </>
      )}

      {state === "error" && (
        <>
          <XCircle className="mx-auto size-14 text-red-500" />
          <h1 className="mt-4 font-display text-2xl font-bold text-forest dark:text-white">Could not verify payment</h1>
          <p className="mt-2 text-muted-foreground">Missing checkout session. Your booking is not confirmed yet.</p>
          <Link href="/equipment" className={cn(buttonStyles("primary"), "mt-6 inline-flex")}>Browse Equipment</Link>
        </>
      )}
    </section>
  );
}
export default function PaymentSuccessPage() { return <Suspense><Inner /></Suspense>; }
