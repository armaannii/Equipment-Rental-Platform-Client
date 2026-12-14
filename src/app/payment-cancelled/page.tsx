import Link from "next/link";
import { XCircle } from "lucide-react";
import { buttonStyles } from "@/lib/ui";
import { cn } from "cn";
export default function PaymentCancelledPage() {
  return (
    <section className="mx-auto max-w-xl px-4 pt-40 pb-24 text-center">
      <XCircle className="mx-auto size-14 text-red-500" />
      <h1 className="heading-caps mt-4 text-3xl text-forest dark:text-brand">Payment Cancelled</h1>
      <p className="mt-3 text-muted-foreground">You cancelled Stripe Checkout, so no payment was taken. Your temporary reservation will expire automatically and release the inventory.</p>
      <div className="mt-7 flex flex-wrap justify-center gap-3">
        <Link href="/equipment" className={cn(buttonStyles("primary"))}>Back to Equipment</Link>
        <Link href="/dashboard/my-rentals" className={cn(buttonStyles("outline"))}>View My Rentals</Link>
      </div>
    </section>
  );
}
