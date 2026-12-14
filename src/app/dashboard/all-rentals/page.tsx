"use client";
import { useEffect, useState } from "react";
import toast from "react-hot-toast";
import { apiFetch, fmtDate, money } from "@/lib/api";
import type { Booking } from "@/lib/type";
import { Badge, Empty, TableWrap, thCls, tdCls, btnSm } from "@/components/dashboard/shared";
import Skeleton from "@/components/ui/skeleton";

export default function AdminRentals() {
  const [rows, setRows] = useState<Booking[]>([]);
  const [loading, setLoading] = useState(true);
  const load = () => apiFetch<Booking[]>("/bookings/admin").then(setRows).catch(() => setRows([])).finally(() => setLoading(false));
  useEffect(() => { load(); }, []);
  async function transition(id: string, status: string) {
    try { await apiFetch(`/bookings/${id}/status`, { method: "PATCH", body: JSON.stringify({ status }) }); toast.success(`Booking ${status}`); load(); }
    catch (e) { toast.error(e instanceof Error ? e.message : "Update failed"); }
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
            {b.status === "confirmed" && <><button onClick={() => transition(b._id, "active")} className={btnSm}>Activate</button><button onClick={() => transition(b._id, "cancelled")} className={btnSm}>Cancel</button></>}
            {b.status === "active" && <button onClick={() => transition(b._id, "completed")} className={btnSm}>Complete</button>}
          </div></td>
        </tr>))}
      </tbody></TableWrap>
  );
}
