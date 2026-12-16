"use client";
import { useEffect, useState } from "react";
import toast from "react-hot-toast";
import { apiFetch, fmtDate, money } from "@/lib/api";
import type { Booking } from "@/lib/type";
import { Badge, Empty, TableWrap, thCls, tdCls, btnSm, btnDanger } from "@/components/dashboard/shared";
import Skeleton from "@/components/ui/skeleton";

export default function AdminRentals() {
  const [rows, setRows] = useState<Booking[]>([]);
  const [loading, setLoading] = useState(true);
  const [busyId, setBusyId] = useState<string | null>(null);
  const load = () => apiFetch<Booking[]>("/bookings/admin").then(setRows).catch(() => setRows([])).finally(() => setLoading(false));
  useEffect(() => { load(); }, []);
  async function transition(b: Booking, status: string) {
    if (status === "rejected" || status === "cancelled") {
      const verb = status === "rejected" ? "Reject" : "Cancel";
      const msg = b.paymentStatus === "paid"
        ? `${verb} this paid booking? The payment will be refunded automatically through Stripe.`
        : `${verb} this booking?`;
      if (!confirm(msg)) return;
    }
    setBusyId(b._id);
    try {
      const res = await apiFetch<{ refundStatus?: string | null }>(`/bookings/${b._id}/status`, { method: "PATCH", body: JSON.stringify({ status }) });
      const refundSuffix =
        res.refundStatus === "succeeded" ? " — refund completed via Stripe"
        : res.refundStatus === "pending" ? " — refund processing via Stripe"
        : "";
      toast.success(
        status === "confirmed" ? "Booking confirmed"
        : status === "rejected" ? `Booking rejected${refundSuffix}`
        : status === "cancelled" ? `Booking cancelled${refundSuffix}`
        : `Booking ${status}`,
      );
      load();
    }
    catch (e) { toast.error(e instanceof Error ? e.message : "Update failed"); }
    finally { setBusyId(null); }
  }
  if (loading) return <Skeleton className="h-64 w-full" />;
  if (!rows.length) return <Empty title="No rentals yet" text="All platform bookings will appear here." />;
  return (
    <TableWrap><thead><tr>{["Customer", "Owner", "Equipment", "Duration", "Qty", "Amount", "Payment", "Status", "Booked", "Actions"].map(h => <th key={h} className={thCls}>{h}</th>)}</tr></thead>
      <tbody>{rows.map(b => (
        <tr key={b._id}>
          <td className={tdCls}>{b.customerName}<br /><span className="text-xs text-muted-foreground">{b.customerEmail}</span></td>
          <td className={tdCls}>{b.ownerEmail}</td><td className={tdCls}>{b.equipmentName}</td>
          <td className={tdCls}>{fmtDate(b.startDate)} → {fmtDate(b.endDate)}</td><td className={tdCls}>{b.quantity}</td>
          <td className={tdCls}>{money(b.totalAmount)}</td><td className={tdCls}><Badge value={b.paymentStatus} /></td>
          <td className={tdCls}><Badge value={b.status} /></td><td className={tdCls}>{fmtDate(b.createdAt)}</td>
          <td className={tdCls}><div className="flex flex-wrap gap-2">
            {b.status === "pending_approval" && <>
              <button onClick={() => transition(b, "confirmed")} disabled={busyId === b._id} className={btnSm}>Confirm Booking</button>
              <button onClick={() => transition(b, "rejected")} disabled={busyId === b._id} className={btnDanger}>Reject</button>
            </>}
            {b.status === "pending_payment" && <>
              <button disabled title="Waiting for payment verification — a booking can only be confirmed after Stripe payment is verified by webhook" className={btnSm}>Confirm Booking</button>
              <button onClick={() => transition(b, "rejected")} disabled={busyId === b._id} className={btnDanger}>Reject</button>
              <span className="basis-full text-[11px] text-muted-foreground">Waiting for payment verification…</span>
            </>}
            {b.status === "confirmed" && <><button onClick={() => transition(b, "active")} disabled={busyId === b._id} className={btnSm}>Activate</button><button onClick={() => transition(b, "cancelled")} disabled={busyId === b._id} className={btnSm}>Cancel</button></>}
            {b.status === "active" && <button onClick={() => transition(b, "completed")} disabled={busyId === b._id} className={btnSm}>Complete</button>}
          </div></td>
        </tr>))}
      </tbody></TableWrap>
  );
}
