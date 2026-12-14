"use client";
import { useEffect, useState } from "react";
import toast from "react-hot-toast";
import { apiFetch, fmtDate, money } from "@/lib/api";
import type { Booking } from "@/lib/type";
import { Badge, Empty, TableWrap, thCls, tdCls, btnSm } from "@/components/dashboard/shared";
import Skeleton from "@/components/ui/skeleton";

export default function OwnerRentals() {
  const [rows, setRows] = useState<Booking[]>([]);
  const [loading, setLoading] = useState(true);
  const load = () => apiFetch<Booking[]>("/bookings/owner").then(setRows).catch(() => setRows([])).finally(() => setLoading(false));
  useEffect(() => { load(); }, []);
  async function transition(id: string, status: string) {
    try { await apiFetch(`/bookings/${id}/status`, { method: "PATCH", body: JSON.stringify({ status }) }); toast.success(`Rental ${status}`); load(); }
    catch (e) { toast.error(e instanceof Error ? e.message : "Update failed"); }
  }
  if (loading) return <Skeleton className="h-64 w-full" />;
  if (!rows.length) return <Empty title="No rentals on your equipment yet" text="Bookings for your approved listings will appear here." />;
  return (
    <TableWrap><thead><tr>{["Customer", "Equipment", "Rental Duration", "Quantity", "Booking Amount", "Payment Status", "Booking Status", "Actions"].map(h => <th key={h} className={thCls}>{h}</th>)}</tr></thead>
      <tbody>{rows.map(b => (
        <tr key={b._id}>
          <td className={tdCls}>{b.customerName || "Customer"}<br /><span className="text-xs text-muted-foreground">{b.customerEmail}</span></td>
          <td className={tdCls}>{b.equipmentName}</td>
          <td className={tdCls}>{fmtDate(b.startDate)} → {fmtDate(b.endDate)}</td>
          <td className={tdCls}>{b.quantity}</td><td className={tdCls}>{money(b.totalAmount)}</td>
          <td className={tdCls}><Badge value={b.paymentStatus} /></td><td className={tdCls}><Badge value={b.status} /></td>
          <td className={tdCls}><div className="flex flex-wrap gap-2">
            {b.status === "confirmed" && <button onClick={() => transition(b._id, "active")} className={btnSm}>Start Rental</button>}
            {b.status === "active" && <button onClick={() => transition(b._id, "completed")} className={btnSm}>Complete</button>}
            {!["confirmed", "active"].includes(b.status) && <span className="text-xs text-muted-foreground">—</span>}
          </div></td>
        </tr>))}
      </tbody></TableWrap>
  );
}
