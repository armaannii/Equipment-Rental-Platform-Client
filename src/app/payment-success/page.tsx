"use client";
import { Suspense, useEffect, useRef, useState } from "react";
import Link from "next/link";
import { useSearchParams } from "next/navigation";
import { CheckCircle2, Clock3, Loader2, RefreshCw, XCircle } from "lucide-react";
import toast from "react-hot-toast";
import { apiFetch, money } from "@/lib/api";
import type { PaymentReceipt } from "@/lib/type";
import PaymentReceiptCard from "@/components/payments/payment-receipt";
import { buttonStyles } from "@/lib/ui";
import { cn } from "cn";

type ViewState = "verifying" | "paid" | "failed" | "rejected" | "cancelled" | "timeout" | "error";

interface PaymentStatus {
  bookingId: string;
  bookingStatus: string;
  paymentStatus: string;
}

const POLL_INTERVAL_MS = 3000;
const MAX_POLLS = 20; // ~60 seconds of verification before offering a manual re-check

function Inner() {
  const params = useSearchParams();
  const sessionId = params.get("session_id");
  const [view, setView] = useState<ViewState>(sessionId ? "verifying" : "error");
  const [status, setStatus] = useState<PaymentStatus | null>(null);
  const [receipt, setReceipt] = useState<PaymentReceipt | null>(null);
  const [runId, setRunId] = useState(0);
  const toastedRef = useRef(false);

  useEffect(() => {
    if (!sessionId) return;

    // Inform the user immediately; nothing is marked paid here — only the
    // signed Stripe webhook (server-side) can do that. Polling below only
    // reads the resulting status from our protected endpoint.
    if (!toastedRef.current) {
      toastedRef.current = true;
      toast.success(
        "Payment successful! Your booking is being processed — it will be confirmed once your payment is verified through the Stripe webhook.",
        { id: "payment-success", duration: 5000 },
      );
    }

    let cancelled = false;
    let timer: ReturnType<typeof setTimeout> | undefined;
    let attempts = 0;

    const poll = async () => {
      // Sequential awaits: a new request is only scheduled after the previous
      // one settles, so polls can never overlap.
      try {
        const s = await apiFetch<PaymentStatus>(
          `/payments/status-by-session/${encodeURIComponent(sessionId)}`,
        );
        if (cancelled) return;
        setStatus(s);

        const terminal =
          s.paymentStatus === "paid" ||
          s.paymentStatus === "failed" ||
          s.bookingStatus === "expired" ||
          s.bookingStatus === "rejected" ||
          s.bookingStatus === "cancelled";

        if (s.paymentStatus === "paid" && s.bookingStatus !== "rejected" && s.bookingStatus !== "cancelled") {
          const rec = await apiFetch<PaymentReceipt>(`/payments/receipt/${s.bookingId}`).catch(() => null);
          if (cancelled) return;
          if (rec) {
            setReceipt(rec);
            setView("paid");
            return;
          }
          // Paid but receipt fetch failed transiently — keep polling (below)
          // rather than stopping on a receipt-less success screen.
        }
        if (s.bookingStatus === "rejected") { setView("rejected"); return; }
        if (s.bookingStatus === "cancelled") { setView("cancelled"); return; }
        if (s.paymentStatus === "failed" || s.bookingStatus === "expired") { setView("failed"); return; }
        if (terminal) { setView("failed"); return; }
      } catch {
        // 404 (webhook not processed yet / session not linked) or a temporary
        // network error: keep verifying — never infer failure from this.
        if (cancelled) return;
      }
      if (cancelled) return;
      if (++attempts >= MAX_POLLS) {
        // Timeout only: payment may still verify later via webhook.
        setView("timeout");
        return;
      }
      timer = setTimeout(poll, POLL_INTERVAL_MS);
    };

    poll();
    return () => {
      cancelled = true;
      if (timer) clearTimeout(timer);
    };
  }, [sessionId, runId]);

  const checkAgain = () => {
    setReceipt(null);
    setStatus(null);
    setView("verifying");
    setRunId((n) => n + 1);
  };

  const bookingConfirmed = status?.bookingStatus === "confirmed" || status?.bookingStatus === "active" || status?.bookingStatus === "completed";

  return (
    <section className="mx-auto max-w-2xl px-4 pt-40 pb-24 text-center">
      {view === "verifying" && (
        <>
          <Loader2 className="mx-auto size-12 animate-spin text-brand" />
          <h1 className="mt-4 font-display text-2xl font-bold text-forest dark:text-white">Verifying Payment with Stripe…</h1>
          <p className="mt-2 text-muted-foreground">
            Payment received — still verifying. Please wait while we confirm your payment.
          </p>
        </>
      )}

      {view === "paid" && (
        <>
          <CheckCircle2 className="mx-auto size-14 text-emerald-500" />
          <p className="mt-4 text-[11px] font-bold tracking-[0.2em] text-emerald-600 uppercase dark:text-emerald-400">
            Payment Confirmed
          </p>
          <h1 className="heading-caps mt-2 text-3xl text-forest dark:text-brand">
            {bookingConfirmed ? "Your booking has been confirmed!" : "Booking Reserved Successfully!"}
          </h1>
          <p className="mt-3 leading-relaxed text-muted-foreground">
            {bookingConfirmed
              ? "Your booking has been confirmed by the equipment owner. Keep this receipt for your records."
              : "Payment successful! Your booking is awaiting owner approval."}{" "}
            Total paid: <span className="font-bold text-forest dark:text-white">{receipt ? money(receipt.totalAmount) : ""}</span>
          </p>
          {receipt && (
            <div className="mt-6">
              <PaymentReceiptCard receipt={receipt} />
            </div>
          )}
          <div className="mt-6 flex flex-wrap justify-center gap-3 print:hidden">
            <Link href="/dashboard/my-rentals" className={cn(buttonStyles("primary"))}>Go to My Rentals</Link>
            <Link href="/equipment" className={cn(buttonStyles("outline"))}>Browse More Equipment</Link>
          </div>
        </>
      )}

      {view === "failed" && (
        <>
          <XCircle className="mx-auto size-14 text-red-500" />
          <h1 className="mt-4 font-display text-2xl font-bold text-forest dark:text-white">Payment failed. Please try again.</h1>
          <p className="mt-2 leading-relaxed text-muted-foreground">
            Your payment was not completed, so this booking is not paid. You can retry payment from My Rentals
            or browse other equipment.
          </p>
          <div className="mt-6 flex flex-wrap justify-center gap-3">
            <Link href="/dashboard/my-rentals" className={cn(buttonStyles("primary"))}>Go to My Rentals</Link>
            <Link href="/equipment" className={cn(buttonStyles("outline"))}>Browse More Equipment</Link>
          </div>
        </>
      )}

      {view === "rejected" && (
        <>
          <XCircle className="mx-auto size-14 text-amber-500" />
          <h1 className="mt-4 font-display text-2xl font-bold text-forest dark:text-white">Booking rejected</h1>
          <p className="mt-2 leading-relaxed text-muted-foreground">
            The equipment owner rejected this booking request. If a payment was taken, it will be refunded
            through Stripe — your payment record remains available for reference.
          </p>
          <div className="mt-6 flex flex-wrap justify-center gap-3">
            <Link href="/dashboard/my-rentals" className={cn(buttonStyles("primary"))}>Go to My Rentals</Link>
            <Link href="/equipment" className={cn(buttonStyles("outline"))}>Browse More Equipment</Link>
          </div>
        </>
      )}

      {view === "cancelled" && (
        <>
          <XCircle className="mx-auto size-14 text-red-500" />
          <h1 className="mt-4 font-display text-2xl font-bold text-forest dark:text-white">Booking cancelled</h1>
          <p className="mt-2 text-muted-foreground">This booking was cancelled and is no longer active.</p>
          <div className="mt-6 flex flex-wrap justify-center gap-3">
            <Link href="/dashboard/my-rentals" className={cn(buttonStyles("primary"))}>Go to My Rentals</Link>
            <Link href="/equipment" className={cn(buttonStyles("outline"))}>Browse More Equipment</Link>
          </div>
        </>
      )}

      {view === "timeout" && (
        <>
          <Clock3 className="mx-auto size-14 text-brand" />
          <h1 className="mt-4 font-display text-2xl font-bold text-forest dark:text-white">
            Payment verification is taking longer than expected. Please check My Rentals shortly.
          </h1>
          <p className="mt-2 leading-relaxed text-muted-foreground">
            Stripe&apos;s webhook hasn&apos;t confirmed your payment yet — this doesn&apos;t mean it failed.
            Your booking will update automatically once it&apos;s verified.
          </p>
          <div className="mt-6 flex flex-wrap justify-center gap-3">
            <button type="button" onClick={checkAgain} className={cn(buttonStyles("primary"), "inline-flex items-center gap-2")}>
              <RefreshCw className="size-4" /> Check Again
            </button>
            <Link href="/dashboard/my-rentals" className={cn(buttonStyles("outline"))}>Go to My Rentals</Link>
          </div>
        </>
      )}

      {view === "error" && (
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
