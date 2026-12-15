"use client";
import { useEffect, useState } from "react";
import Link from "next/link";
import toast from "react-hot-toast";
import { apiFetch, money } from "@/lib/api";
import type { Equipment } from "@/lib/type";
import { Empty, TableWrap, thCls, tdCls, btnSm, btnDanger } from "@/components/dashboard/shared";
import Skeleton from "@/components/ui/skeleton";

export default function FavoritesPage() {
  const [rows, setRows] = useState<Array<{ _id: string; equipmentId: string; equipment: Equipment }>>([]);
  const [loading, setLoading] = useState(true);
  const load = () => apiFetch<typeof rows>("/favorites").then(setRows).catch(() => setRows([])).finally(() => setLoading(false));
  useEffect(() => { load(); }, []);
  async function remove(equipmentId: string) {
    try { await apiFetch(`/favorites/${equipmentId}`, { method: "DELETE" }); toast.success("Removed from favorites"); load(); }
    catch (e) { toast.error(e instanceof Error ? e.message : "Remove failed"); }
  }
  if (loading) return <Skeleton className="h-64 w-full" />;
  if (!rows.length) return <Empty title="No favorites yet" text="Tap “Save to favorites” on any equipment details page." />;
  return (
    <TableWrap>
      <thead>
        <tr>{["Equipment", "Category", "Rental Price", "Location", "Availability", "Actions"].map(h => <th key={h} className={thCls}>{h}</th>)}</tr>
      </thead>
      <tbody>
        {rows.map(r => (
          <tr key={r._id}>
            <td className={tdCls}>
              <span className="flex items-center gap-3">
                {/* eslint-disable-next-line @next/next/no-img-element */}
                <img src={r.equipment.image || "https://images.pexels.com/photos/1216589/pexels-photo-1216589.jpeg?auto=compress&cs=tinysrgb&w=300"} alt={r.equipment.name} className="size-12 shrink-0 rounded-lg object-cover" loading="lazy" />
                <span className="font-bold">{r.equipment.name}</span>
              </span>
            </td>
            <td className={tdCls}>{r.equipment.category}</td>
            <td className={tdCls}>{money(r.equipment.rentalPrice)} / {r.equipment.rentalType?.toLowerCase()}</td>
            <td className={tdCls}>{r.equipment.location || "—"}</td>
            <td className={tdCls}>{r.equipment.availableQuantity > 0 ? `${r.equipment.availableQuantity} available` : "Out of stock"}</td>
            <td className={tdCls}>
              <div className="flex flex-wrap gap-2">
                <Link href={`/equipment/${r.equipmentId}`} className={btnSm}>View Details</Link>
                <button onClick={() => remove(String(r.equipmentId))} className={btnDanger}>Remove Favorite</button>
              </div>
            </td>
          </tr>
        ))}
      </tbody>
    </TableWrap>
  );
}
