"use client";
import { useEffect, useState } from "react";
import Link from "next/link";
import toast from "react-hot-toast";
import { apiFetch, fmtDate, money } from "@/lib/api";
import type { Equipment } from "@/lib/type";
import { Badge, Empty, TableWrap, thCls, tdCls, btnSm, btnDanger } from "@/components/dashboard/shared";
import Skeleton from "@/components/ui/skeleton";

export default function AdminEquipment() {
  const [rows, setRows] = useState<Equipment[]>([]);
  const [filter, setFilter] = useState("all");
  const [loading, setLoading] = useState(true);
  const load = () => apiFetch<Equipment[]>("/equipment/all").then(setRows).catch(() => setRows([])).finally(() => setLoading(false));
  useEffect(() => { load(); }, []);
  async function act(id: string, action: "approve" | "reject" | "delete") {
    if (action === "delete" && !confirm("Delete this listing permanently?")) return;
    try {
      if (action === "delete") await apiFetch(`/equipment/${id}`, { method: "DELETE" });
      else await apiFetch(`/equipment/${id}/${action}`, { method: "PATCH" });
      toast.success(action === "delete" ? "Deleted" : `Listing ${action}d`); load();
    } catch (e) { toast.error(e instanceof Error ? e.message : "Action failed"); }
  }
  if (loading) return <Skeleton className="h-64 w-full" />;
  const shown = filter === "all" ? rows : rows.filter(r => r.approvalStatus === filter);
  return (
    <div className="space-y-4">
      <div className="flex flex-wrap gap-2">
        {[["all", "All"], ["pending", "Pending"], ["approved", "Approved"], ["rejected", "Rejected"]].map(([v, l]) => (
          <button key={v} onClick={() => setFilter(v)} className={filter === v ? "rounded-full bg-forest px-4 py-2 font-display text-xs font-bold uppercase text-white dark:bg-brand dark:text-forest" : "rounded-full border border-border px-4 py-2 font-display text-xs font-bold uppercase text-forest transition-colors hover:bg-muted dark:text-white dark:hover:bg-white/10"}>{l} ({v === "all" ? rows.length : rows.filter(r => r.approvalStatus === v).length})</button>
        ))}
      </div>
      {!shown.length ? <Empty title="No equipment in this view" text="Adjust the filter above." /> : (
        <TableWrap><thead><tr>{["Equipment", "Category", "Owner", "Price", "Qty", "Approval Status", "Created", "Actions"].map(h => <th key={h} className={thCls}>{h}</th>)}</tr></thead>
          <tbody>{shown.map(r => (
            <tr key={r._id}>
              <td className={tdCls}><Link href={`/equipment/${r._id}`} className="font-bold hover:text-brand">{r.name}</Link></td>
              <td className={tdCls}>{r.category}</td><td className={tdCls}>{r.ownerName || r.ownerEmail}</td>
              <td className={tdCls}>{money(r.rentalPrice)}</td><td className={tdCls}>{r.availableQuantity}</td>
              <td className={tdCls}><Badge value={r.approvalStatus} /></td><td className={tdCls}>{fmtDate(r.createdAt)}</td>
              <td className={tdCls}><div className="flex flex-wrap gap-2">
                {r.approvalStatus !== "approved" && <button onClick={() => act(r._id, "approve")} className={btnSm}>Approve</button>}
                {r.approvalStatus !== "rejected" && <button onClick={() => act(r._id, "reject")} className={btnSm}>Reject</button>}
                <button onClick={() => act(r._id, "delete")} className={btnDanger}>Delete</button>
              </div></td>
            </tr>))}
          </tbody></TableWrap>
      )}
    </div>
  );
}
