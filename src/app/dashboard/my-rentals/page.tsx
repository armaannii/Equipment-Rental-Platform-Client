"use client";
import { useEffect, useState } from "react";
import Link from "next/link";
import toast from "react-hot-toast";
import { apiFetch, fmtDate, money } from "@/lib/api";
import type { Booking } from "@/lib/type";
import { Badge, Empty, TableWrap, thCls, tdCls, btnSm } from "@/components/dashboard/shared";
import Skeleton from "@/components/ui/skeleton";

export default function MyRentals() {
  const [rows, setRows] = useState<Booking[]>([]);
  const [loading, setLoading] = useState(true);
  const load = () => apiFetch<Booking[]>("/bookings/my").then(setRows).catch(() => setRows([])).finally(() => setLoading(false));
  useEffect(() => { load(); }, []);
  async function cancel(id: string) {
    if (!confirm("Cancel this booking? Paid bookings keep their payment record; the server validates eligibility.")) return;
    try { await apiFetch(`/bookings/${id}/status`, { method: "PATCH", body: JSON.stringify({ status: "cancelled" }) }); toast.success("Booking cancelled"); load(); }
    catch (e) { toast.error(e instanceof Error ? e.message : "Cancellation failed"); }
  }
  if (loading) return <Skeleton className="h-64 w-full" />;
  if (!rows.length) return <Empty title="No rentals yet" text="Browse approved equipment and book your first rental." />;
  return (
    <TableWrap><thead><tr>{["Equipment Name", "Rental Start", "Rental End", "Booking Date", "Total Amount", "Payment Status", "Booking Status", "Actions"].map(h => <th key={h} className={thCls}>{h}</th>)}</tr></thead>
      <tbody>{rows.map(b => (
        <tr key={b._id}>
          <td className={tdCls}><Link href={`/equipment/${b.equipmentId}`} className="font-bold hover:text-brand">{b.equipmentName || "Equipment"}</Link></td>
          <td className={tdCls}>{fmtDate(b.startDate)}</td><td className={tdCls}>{fmtDate(b.endDate)}</td>
          <td className={tdCls}>{fmtDate(b.createdAt)}</td><td className={tdCls}>{money(b.totalAmount)}</td>
          <td className={tdCls}><Badge value={b.paymentStatus} /></td><td className={tdCls}><Badge value={b.status} /></td>
          <td className={tdCls}>{["pending_payment", "confirmed"].includes(b.status) && <button onClick={() => cancel(b._id)} className={btnSm}>Cancel</button>}</td>
        </tr>))}
      </tbody></TableWrap>
  );
}
