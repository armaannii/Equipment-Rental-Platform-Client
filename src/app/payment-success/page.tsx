"use client";
import { Suspense, useEffect } from "react";
import Link from "next/link";
import { useRouter, useSearchParams } from "next/navigation";
import { CheckCircle2, Loader2, XCircle } from "lucide-react";
import toast from "react-hot-toast";
import { buttonStyles } from "@/lib/ui";
import { cn } from "cn";

const REDIRECT_DELAY_MS = 2000;

function Inner() {
  const params = useSearchParams();
  const router = useRouter();
  const sessionId = params.get("session_id");

  useEffect(() => {
    if (!sessionId) return;
    // Fixed toast id de-duplicates under StrictMode double-mounts; the
    // cleanup below clears the pending redirect so each mount reschedules it.

    // The booking is NOT confirmed yet — that happens only when Stripe's
    // webhook verifies payment server-side. Tell the user payment succeeded
    // and the booking is being processed, then send them to My Rentals to
    // watch the status settle (pending_payment -> confirmed/paid).
    toast.success(
      "Payment successful! Your booking is being processed — it will be confirmed once your payment is verified through the Stripe webhook.",
      { id: "payment-success", duration: 5000 },
    );

    const timer = setTimeout(() => {
      router.replace("/dashboard/my-rentals");
    }, REDIRECT_DELAY_MS);
    return () => clearTimeout(timer);
  }, [sessionId, router]);

  return (
    <section className="mx-auto max-w-xl px-4 pt-40 pb-24 text-center">
      {sessionId ? (
        <>
          <CheckCircle2 className="mx-auto size-14 text-brand" />
          <h1 className="heading-caps mt-4 text-3xl text-forest dark:text-brand">Payment Successful</h1>
          <p className="mt-3 leading-relaxed text-muted-foreground">
            Your booking is being processed. It will be confirmed once your payment
            is verified through the Stripe webhook — you can track it in My Rentals.
          </p>
          <p className="mt-5 inline-flex items-center gap-2 text-sm font-semibold text-muted-foreground" role="status">
            <Loader2 className="size-4 animate-spin text-brand" /> Redirecting to My Rentals…
          </p>
          <div>
            <Link href="/dashboard/my-rentals" className={cn(buttonStyles("primary"), "mt-6 inline-flex")}>
              View My Rentals
            </Link>
          </div>
        </>
      ) : (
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
