"use client";
import { useEffect, useState } from "react";
import Link from "next/link";
import toast from "react-hot-toast";
import { X } from "lucide-react";
import { apiFetch, fmtDate, money } from "@/lib/api";
import type { Booking, PaymentReceipt } from "@/lib/type";
import { Badge, Empty, TableWrap, thCls, tdCls, btnSm } from "@/components/dashboard/shared";
import PaymentReceiptCard from "@/components/payments/payment-receipt";
import Skeleton from "@/components/ui/skeleton";

export default function MyRentals() {
  const [rows, setRows] = useState<Booking[]>([]);
  const [loading, setLoading] = useState(true);
  const [receipt, setReceipt] = useState<PaymentReceipt | null>(null);
  const [receiptBooking, setReceiptBooking] = useState<Booking | null>(null);
  const load = () => apiFetch<Booking[]>("/bookings/my").then(setRows).catch(() => setRows([])).finally(() => setLoading(false));
  useEffect(() => { load(); }, []);
  async function cancel(b: Booking) {
    const msg = b.paymentStatus === "paid"
      ? "Cancel this booking? Your payment will be refunded automatically through Stripe."
      : "Cancel this unpaid booking reservation?";
    if (!confirm(msg)) return;
    try {
      const res = await apiFetch<{ refundStatus?: string | null }>(`/bookings/${b._id}/status`, { method: "PATCH", body: JSON.stringify({ status: "cancelled" }) });
      toast.success(
        res.refundStatus === "succeeded" ? "Booking cancelled — refund completed via Stripe"
        : res.refundStatus === "pending" ? "Booking cancelled — refund processing via Stripe"
        : "Booking cancelled",
      );
      load();
    }
    catch (e) { toast.error(e instanceof Error ? e.message : "Cancellation failed"); }
  }
  function confirmDeadline(b: Booking): string | null {
    if (b.status !== "pending_approval") return null;
    const paidMs = b.paidAt ? new Date(b.paidAt).getTime() : new Date(b.createdAt || "").getTime();
    const deadline = Math.min(paidMs + 24 * 3600 * 1000, new Date(b.startDate).getTime());
    if (!Number.isFinite(deadline)) return null;
    return new Date(deadline).toLocaleString("en-GB", { day: "numeric", month: "short", hour: "2-digit", minute: "2-digit" });
  }
  async function openReceipt(b: Booking) {
    setReceiptBooking(b);
    setReceipt(null);
    try {
      const r = await apiFetch<PaymentReceipt>(`/payments/receipt/${b._id}`);
      setReceipt(r);
    } catch (e) {
      toast.error(e instanceof Error ? e.message : "Receipt not available for this booking");
      setReceiptBooking(null);
    }
  }
  if (loading) return <Skeleton className="h-64 w-full" />;
  if (!rows.length) return <Empty title="No rentals yet" text="Browse approved equipment and book your first rental." />;
  return (
    <>
      <TableWrap><thead><tr>{["Equipment Name", "Rental Start", "Rental End", "Booking Date", "Total Amount", "Payment Status", "Booking Status", "Actions"].map(h => <th key={h} className={thCls}>{h}</th>)}</tr></thead>
        <tbody>{rows.map(b => (
          <tr key={b._id}>
            <td className={tdCls}><Link href={`/equipment/${b.equipmentId}`} className="font-bold hover:text-brand">{b.equipmentName || "Equipment"}</Link></td>
            <td className={tdCls}>{fmtDate(b.startDate)}</td><td className={tdCls}>{fmtDate(b.endDate)}</td>
            <td className={tdCls}>{fmtDate(b.createdAt)}</td><td className={tdCls}>{money(b.totalAmount)}</td>
            <td className={tdCls}><Badge value={b.paymentStatus} /></td>
            <td className={tdCls}>
              <Badge value={b.status} />
              {confirmDeadline(b) && (
                <span className="mt-1 block text-[11px] leading-snug text-muted-foreground">
                  Awaiting owner confirmation — confirm by {confirmDeadline(b)}, or your booking will be automatically cancelled and refunded.
                </span>
              )}
            </td>
            <td className={tdCls}>
              <div className="flex flex-wrap gap-2">
                {["pending_payment", "pending_approval"].includes(b.status) && <button onClick={() => cancel(b)} className={btnSm}>Cancel</button>}
                {b.paymentStatus === "paid" && b.status !== "rejected" && b.status !== "cancelled" && (
                  <button onClick={() => openReceipt(b)} className={btnSm}>Receipt</button>
                )}
              </div>
            </td>
          </tr>))}
        </tbody></TableWrap>

      {receiptBooking && (
        <div className="fixed inset-0 z-[70] flex items-end justify-center bg-night/60 p-0 sm:items-center sm:p-4" role="dialog" aria-modal="true" aria-label="Payment receipt">
          <div className="max-h-[92vh] w-full max-w-2xl overflow-y-auto rounded-t-3xl bg-white p-4 shadow-2xl sm:rounded-3xl sm:p-6 dark:bg-card">
            <div className="mb-4 flex items-center justify-between print:hidden">
              <h2 className="font-display text-lg font-bold text-forest dark:text-white">Payment Receipt</h2>
              <button onClick={() => { setReceiptBooking(null); setReceipt(null); }} aria-label="Close receipt" className="grid size-9 place-items-center rounded-full border border-border text-forest transition-colors hover:bg-muted dark:border-white/15 dark:text-white">
                <X className="size-4" />
              </button>
            </div>
            {receipt ? <PaymentReceiptCard receipt={receipt} /> : <Skeleton className="h-72 w-full rounded-2xl" />}
          </div>
        </div>
      )}
    </>
  );
}
