"use client";
import { useEffect, useState } from "react";
import Link from "next/link";
import toast from "react-hot-toast";
import { apiFetch, fmtDate, money } from "@/lib/api";
import { CATEGORIES, RENTAL_TYPES, type Equipment } from "@/lib/type";
import { Badge, Empty, TableWrap, thCls, tdCls, btnSm, btnDanger, inputCls, lblCls } from "@/components/dashboard/shared";
import Skeleton from "@/components/ui/skeleton";

export default function MyEquipment() {
  const [rows, setRows] = useState<Equipment[]>([]);
  const [loading, setLoading] = useState(true);
  const [editing, setEditing] = useState<Equipment | null>(null);
  const load = () => apiFetch<Equipment[]>("/equipment/mine").then(setRows).catch(() => setRows([])).finally(() => setLoading(false));
  useEffect(() => { load(); }, []);

  async function remove(id: string) {
    if (!confirm("Delete this equipment listing?")) return;
    try { await apiFetch(`/equipment/${id}`, { method: "DELETE" }); toast.success("Deleted"); load(); }
    catch (e) { toast.error(e instanceof Error ? e.message : "Delete failed"); }
  }
  async function save(e: React.FormEvent) {
    e.preventDefault(); if (!editing) return;
    try {
      await apiFetch(`/equipment/${editing._id}`, { method: "PATCH", body: JSON.stringify({ ...editing, rentalPrice: Number(editing.rentalPrice), availableQuantity: Number(editing.availableQuantity) }) });
      toast.success("Updated (important changes need re-approval)"); setEditing(null); load();
    } catch (err) { toast.error(err instanceof Error ? err.message : "Update failed"); }
  }
  const setE = (k: string) => (e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement | HTMLSelectElement>) => setEditing(ed => ed ? { ...ed, [k]: e.target.value } : ed);

  if (loading) return <Skeleton className="h-64 w-full" />;
  return (
    <div className="space-y-6">
      {editing && (
        <form onSubmit={save} className="rounded-3xl border border-border bg-card p-6 shadow-soft dark:border-white/10">
          <h2 className="font-display text-lg font-bold uppercase text-forest dark:text-white">Update: {editing.name}</h2>
          <div className="mt-4 grid gap-4 sm:grid-cols-2">
            <label className="block"><span className={lblCls}>Name</span><input value={editing.name} onChange={setE("name")} className={inputCls} /></label>
            <label className="block"><span className={lblCls}>Location</span><input value={editing.location || ""} onChange={setE("location")} className={inputCls} /></label>
            <label className="block"><span className={lblCls}>Rental Price</span><input type="number" value={editing.rentalPrice} onChange={setE("rentalPrice")} className={inputCls} /></label>
            <label className="block"><span className={lblCls}>Available Quantity</span><input type="number" value={editing.availableQuantity} onChange={setE("availableQuantity")} className={inputCls} /></label>
            <label className="block"><span className={lblCls}>Image URL</span><input value={editing.image || ""} onChange={setE("image")} className={inputCls} /></label>
            <label className="block"><span className={lblCls}>Category</span><select value={editing.category || ""} onChange={setE("category")} className={inputCls}>{CATEGORIES.map(c => <option key={c}>{c}</option>)}</select></label>
            <label className="block"><span className={lblCls}>Rental Type</span><select value={editing.rentalType || "Daily"} onChange={setE("rentalType")} className={inputCls}>{RENTAL_TYPES.map(c => <option key={c}>{c}</option>)}</select></label>
            <label className="block"><span className={lblCls}>Condition</span><input value={editing.condition || ""} onChange={setE("condition")} className={inputCls} /></label>
            <label className="block"><span className={lblCls}>Brand</span><input value={editing.brand || ""} onChange={setE("brand")} className={inputCls} placeholder="Brand" /></label>
            <label className="block"><span className={lblCls}>Model</span><input value={editing.model || ""} onChange={setE("model")} className={inputCls} placeholder="Model" /></label>
            <label className="block sm:col-span-2"><span className={lblCls}>Description</span><textarea rows={3} value={editing.description || ""} onChange={setE("description")} className="w-full border-2 border-input bg-white px-3 py-2 text-sm dark:bg-transparent dark:text-white" /></label>
            <label className="block sm:col-span-2"><span className={lblCls}>Rental Terms &amp; Conditions</span><textarea rows={3} value={editing.terms || ""} onChange={setE("terms")} className="w-full border-2 border-input bg-white px-3 py-2 text-sm dark:bg-transparent dark:text-white" /></label>
          </div>
          <div className="mt-4 flex gap-2">
            <button className={btnSm}>Save Changes</button>
            <button type="button" onClick={() => setEditing(null)} className={btnDanger}>Cancel</button>
          </div>
        </form>
      )}
      {!rows.length ? <Empty title="No equipment listed yet" text="Use “Add Equipment” to submit your first listing for approval." /> : (
        <TableWrap><thead><tr>{["Equipment Name", "Category", "Rental Price", "Available Quantity", "Approval Status", "Created", "Actions"].map(h => <th key={h} className={thCls}>{h}</th>)}</tr></thead>
          <tbody>{rows.map(r => (
            <tr key={r._id}>
              <td className={tdCls}><Link href={`/equipment/${r._id}`} className="font-bold hover:text-brand">{r.name}</Link></td>
              <td className={tdCls}>{r.category}</td><td className={tdCls}>{money(r.rentalPrice)} / {r.rentalType?.toLowerCase()}</td>
              <td className={tdCls}>{r.availableQuantity}</td><td className={tdCls}><Badge value={r.approvalStatus} /></td>
              <td className={tdCls}>{fmtDate(r.createdAt)}</td>
              <td className={tdCls}><div className="flex flex-wrap gap-2"><button onClick={() => setEditing(r)} className={btnSm}>Update</button><button onClick={() => remove(r._id)} className={btnDanger}>Delete</button></div></td>
            </tr>))}
          </tbody></TableWrap>
      )}
    </div>
  );
}
