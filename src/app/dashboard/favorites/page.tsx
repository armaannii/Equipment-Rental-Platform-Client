"use client";
import { useEffect, useState } from "react";
import Link from "next/link";
import toast from "react-hot-toast";
import { apiFetch } from "@/lib/api";
import type { Equipment } from "@/lib/type";
import EquipmentCard from "@/components/equipment/equipment-card";
import { Empty, btnDanger } from "@/components/dashboard/shared";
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
  if (loading) return <div className="grid gap-6 sm:grid-cols-2">{Array.from({ length: 2 }).map((_, i) => <Skeleton key={i} className="aspect-[16/10] w-full" />)}</div>;
  if (!rows.length) return <Empty title="No favorites yet" text="Tap “Add to Favorites” on any equipment details page." />;
  return (
    <div className="grid gap-6 sm:grid-cols-2 xl:grid-cols-3">
      {rows.map(r => (
        <div key={r._id} className="space-y-3">
          <EquipmentCard item={r.equipment} />
          <div className="flex gap-2">
            <Link href={`/equipment/${r.equipmentId}`} className="hidden" aria-hidden="true" />
            <button onClick={() => remove(String(r.equipmentId))} className={btnDanger}>Remove Favorite</button>
          </div>
        </div>
      ))}
    </div>
  );
}
