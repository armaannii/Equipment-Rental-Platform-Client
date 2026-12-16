"use client";
import { useState } from "react";
import { useRouter } from "next/navigation";
import toast from "react-hot-toast";
import { apiFetch } from "@/lib/api";
import { CATEGORIES, RENTAL_TYPES } from "@/lib/type";
import { inputCls, lblCls } from "@/components/dashboard/shared";
import ImageUploadField from "@/components/equipment/image-upload-field";

const INIT = { name: "", description: "", category: CATEGORIES[0], location: "", rentalPrice: "", rentalType: "Daily", availableQuantity: "1", condition: "Excellent", brand: "", model: "", image: "", terms: "" };

export default function AddEquipment() {
  const router = useRouter();
  const [form, setForm] = useState({ ...INIT });
  const [busy, setBusy] = useState(false);
  const [uploading, setUploading] = useState(false);
  const set = (k: string) => (e: React.ChangeEvent<HTMLInputElement | HTMLSelectElement | HTMLTextAreaElement>) => setForm(f => ({ ...f, [k]: e.target.value }));

  async function onSubmit(e: React.FormEvent) {
    e.preventDefault(); setBusy(true);
    try {
      await apiFetch("/equipment", { method: "POST", body: JSON.stringify({ ...form, rentalPrice: Number(form.rentalPrice), availableQuantity: Number(form.availableQuantity) }) });
      toast.success("Equipment submitted — pending admin approval");
      router.push("/dashboard/my-equipment"); router.refresh();
    } catch (err) { toast.error(err instanceof Error ? err.message : "Could not add equipment"); }
    finally { setBusy(false); }
  }

  const field = (label: string, key: keyof typeof INIT, opts: { type?: string; required?: boolean; ph?: string } = {}) => (
    <label className="block" key={key}><span className={lblCls}>{label}{opts.required ? " *" : ""}</span><input type={opts.type || "text"} required={opts.required} value={String(form[key])} onChange={set(key as string)} placeholder={opts.ph} className={inputCls} /></label>
  );

  return (
    <form onSubmit={onSubmit} className="rounded-3xl border border-border bg-card p-6 shadow-soft dark:border-white/10">
      <h2 className="font-display text-xl font-bold uppercase text-forest dark:text-white">Add Equipment</h2>
      <p className="mt-1 text-sm text-muted-foreground">New listings start as <strong>pending</strong> and become public only after admin approval.</p>
      <div className="mt-6 grid gap-4 sm:grid-cols-2">
        {field("Equipment Name", "name", { required: true })}
        <label className="block"><span className={lblCls}>Category *</span><select value={form.category} onChange={set("category")} className={inputCls}>{CATEGORIES.map(c => <option key={c}>{c}</option>)}</select></label>
        {field("Location", "location", { required: true })}
        {field("Rental Price (৳)", "rentalPrice", { type: "number", required: true })}
        <label className="block"><span className={lblCls}>Rental Type *</span><select value={form.rentalType} onChange={set("rentalType")} className={inputCls}>{RENTAL_TYPES.map(c => <option key={c}>{c}</option>)}</select></label>
        {field("Available Quantity", "availableQuantity", { type: "number", required: true })}
        {field("Condition", "condition")}
        {field("Brand", "brand")}
        {field("Model", "model")}
        <div className="sm:col-span-2">
          <span className={lblCls}>Equipment Image</span>
          <div className="mt-1.5">
            <ImageUploadField
              value={form.image}
              onChange={(url) => setForm(f => ({ ...f, image: url }))}
              onUploadingChange={setUploading}
            />
          </div>
        </div>
        <label className="block sm:col-span-2"><span className={lblCls}>Description *</span><textarea required rows={4} value={form.description} onChange={set("description")} className="w-full rounded-xl border border-input bg-white px-3.5 py-2.5 text-sm text-forest outline-none focus:ring-2 focus:ring-brand/50 dark:bg-transparent dark:text-white" /></label>
        <label className="block sm:col-span-2"><span className={lblCls}>Rental Terms &amp; Conditions</span><textarea rows={3} value={form.terms} onChange={set("terms")} className="w-full rounded-xl border border-input bg-white px-3.5 py-2.5 text-sm text-forest outline-none focus:ring-2 focus:ring-brand/50 dark:bg-transparent dark:text-white" /></label>
      </div>
      <button disabled={busy || uploading} className="mt-6 rounded-full bg-brand px-7 py-3 font-display text-sm font-bold text-forest shadow-sm transition-colors hover:bg-forest hover:text-white disabled:opacity-60 dark:hover:bg-white dark:hover:text-forest">{busy ? "Submitting…" : "Submit for approval"}</button>
    </form>
  );
}
