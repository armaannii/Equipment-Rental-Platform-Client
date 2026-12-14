"use client";
import { useState } from "react";
import { useRouter } from "next/navigation";
import toast from "react-hot-toast";
import { apiFetch } from "@/lib/api";
import { CATEGORIES, RENTAL_TYPES } from "@/lib/type";
import { inputCls, lblCls } from "@/components/dashboard/shared";

const INIT = { name: "", description: "", category: CATEGORIES[0], location: "", rentalPrice: "", rentalType: "Daily", availableQuantity: "1", condition: "Excellent", brand: "", model: "", image: "", terms: "" };

export default function AddEquipment() {
  const router = useRouter();
  const [form, setForm] = useState({ ...INIT });
  const [busy, setBusy] = useState(false);
  const [uploading, setUploading] = useState(false);
  const set = (k: string) => (e: React.ChangeEvent<HTMLInputElement | HTMLSelectElement | HTMLTextAreaElement>) => setForm(f => ({ ...f, [k]: e.target.value }));

  async function onFile(e: React.ChangeEvent<HTMLInputElement>) {
    const file = e.target.files?.[0]; if (!file) return;
    if (!file.type.startsWith("image/") || file.size > 8 * 1024 * 1024) { toast.error("Choose an image under 8 MB"); return; }
    setUploading(true);
    try {
      const base64 = await new Promise<string>((res, rej) => { const r = new FileReader(); r.onload = () => res(String(r.result)); r.onerror = rej; r.readAsDataURL(file); });
      const data = await apiFetch<{ url: string }>("/uploads/image", { method: "POST", body: JSON.stringify({ imageBase64: base64, name: file.name }) });
      setForm(f => ({ ...f, image: data.url })); toast.success("Image uploaded");
    } catch (err) { toast.error(err instanceof Error ? err.message : "Upload failed — paste an image URL instead"); }
    finally { setUploading(false); }
  }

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
        <label className="block sm:col-span-2"><span className={lblCls}>Equipment Image URL</span><input value={form.image} onChange={set("image")} placeholder="https://… or upload below" className={inputCls} /></label>
        <label className="block sm:col-span-2"><span className={lblCls}>Upload Image (via server → ImageBB)</span><input type="file" accept="image/*" onChange={onFile} className="block w-full text-sm dark:text-white" />{uploading && <span className="text-xs text-muted-foreground">Uploading…</span>}</label>
        <label className="block sm:col-span-2"><span className={lblCls}>Description *</span><textarea required rows={4} value={form.description} onChange={set("description")} className="w-full rounded-xl border border-input bg-white px-3.5 py-2.5 text-sm text-forest outline-none focus:ring-2 focus:ring-brand/50 dark:bg-transparent dark:text-white" /></label>
        <label className="block sm:col-span-2"><span className={lblCls}>Rental Terms &amp; Conditions</span><textarea rows={3} value={form.terms} onChange={set("terms")} className="w-full rounded-xl border border-input bg-white px-3.5 py-2.5 text-sm text-forest outline-none focus:ring-2 focus:ring-brand/50 dark:bg-transparent dark:text-white" /></label>
      </div>
      <button disabled={busy || uploading} className="mt-6 rounded-full bg-brand px-7 py-3 font-display text-sm font-bold text-forest shadow-sm transition-colors hover:bg-forest hover:text-white disabled:opacity-60 dark:hover:bg-white dark:hover:text-forest">{busy ? "Submitting…" : "Submit for approval"}</button>
    </form>
  );
}
