"use client";
import { useMemo, useState } from "react";
import { X } from "lucide-react";
import toast from "react-hot-toast";
import { apiFetch, money } from "@/lib/api";
import { rentalUnits, type Equipment } from "@/lib/type";

export default function BookingModal({ equipment, onClose }: { equipment: Equipment; onClose: () => void }) {
  const today = new Date().toISOString().slice(0, 10);
  const [form, setForm] = useState({ startDate: "", endDate: "", quantity: "1", contactNumber: "", deliveryAddress: "", notes: "" });
  const [error, setError] = useState("");
  const [submitting, setSubmitting] = useState(false);
  const set = (k: string) => (e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement>) => setForm(f => ({ ...f, [k]: e.target.value }));

  const calc = useMemo(() => {
    if (!form.startDate || !form.endDate) return null;
    const days = Math.ceil((new Date(form.endDate).getTime() - new Date(form.startDate).getTime()) / 86400000);
    if (days < 1) return null;
    const units = rentalUnits(days, equipment.rentalType);
    const qty = parseInt(form.quantity) || 0;
    return { days, units, total: equipment.rentalPrice * units * qty };
  }, [form.startDate, form.endDate, form.quantity, equipment]);

  async function onSubmit(e: React.FormEvent) {
    e.preventDefault(); setError("");
    if (!form.startDate || !form.endDate || !form.contactNumber.trim() || !form.deliveryAddress.trim()) return setError("All required fields must be provided.");
    if (form.startDate < today) return setError("Start date cannot be in the past.");
    if (form.endDate <= form.startDate) return setError("End date must be after start date.");
    const qty = parseInt(form.quantity);
    if (!qty || qty < 1) return setError("Quantity must be a positive number.");
    setSubmitting(true);
    try {
      const data = await apiFetch<{ url?: string }>("/bookings", { method: "POST", body: JSON.stringify({ equipmentId: equipment._id, ...form, quantity: qty }) });
      if (data.url) { toast.success("Reservation held — redirecting to Stripe…"); window.location.href = data.url; }
      else throw new Error("No checkout URL returned");
    } catch (err) { const m = err instanceof Error ? err.message : "Booking failed"; setError(m); toast.error(m); }
    finally { setSubmitting(false); }
  }
  const cls = "h-11 w-full rounded-xl border border-input bg-white px-3.5 text-sm text-forest outline-none focus:ring-2 focus:ring-brand/50 dark:bg-transparent dark:text-white";
  const lbl = "font-display text-[11px] font-bold uppercase tracking-wide text-forest dark:text-brand";

  return (
    <div className="fixed inset-0 z-[70] flex items-end justify-center bg-night/60 p-0 sm:items-center sm:p-4" role="dialog" aria-modal="true" aria-label="Book equipment">
      <div className="max-h-[92vh] w-full max-w-lg overflow-y-auto rounded-t-3xl bg-white p-6 shadow-2xl sm:rounded-3xl dark:bg-card">
        <div className="flex items-start justify-between">
          <div><h2 className="font-display text-xl font-black text-forest dark:text-white">Book equipment</h2><p className="text-sm text-muted-foreground">{equipment.name} · {money(equipment.rentalPrice)} / {equipment.rentalType.toLowerCase()}</p></div>
          <button onClick={onClose} aria-label="Close booking form" className="grid size-9 place-items-center rounded-full border border-border text-forest transition-colors hover:bg-muted dark:text-white"><X className="size-4" /></button>
        </div>
        <form onSubmit={onSubmit} className="mt-5 space-y-4">
          <div className="grid grid-cols-2 gap-3">
            <label className="block"><span className={lbl}>Rental Start Date *</span><input type="date" min={today} required value={form.startDate} onChange={set("startDate")} className={cls} /></label>
            <label className="block"><span className={lbl}>Rental End Date *</span><input type="date" min={form.startDate || today} required value={form.endDate} onChange={set("endDate")} className={cls} /></label>
          </div>
          <label className="block"><span className={lbl}>Required Quantity * (available: {equipment.availableQuantity})</span><input type="number" min="1" max={equipment.availableQuantity} required value={form.quantity} onChange={set("quantity")} className={cls} /></label>
          <label className="block"><span className={lbl}>Contact Number *</span><input required value={form.contactNumber} onChange={set("contactNumber")} placeholder="+880 1…" className={cls} /></label>
          <label className="block"><span className={lbl}>Delivery Address *</span><input required value={form.deliveryAddress} onChange={set("deliveryAddress")} placeholder="Street, area, city" className={cls} /></label>
          <label className="block"><span className={lbl}>Additional Notes</span><textarea value={form.notes} onChange={set("notes")} rows={3} className="w-full rounded-xl border border-input bg-white px-3.5 py-2.5 text-sm text-forest outline-none focus:ring-2 focus:ring-brand/50 dark:bg-transparent dark:text-white" /></label>
          {calc && (
            <div className="rounded-2xl bg-mist p-4 text-sm dark:bg-muted/50">
              <p className="font-display font-bold text-forest dark:text-brand">Price Breakdown</p>
              <p className="mt-1 text-muted-foreground">{money(equipment.rentalPrice)} × {calc.units} {equipment.rentalType.toLowerCase()} unit(s) ({calc.days} day(s)) × {form.quantity} unit(s)</p>
              <p className="mt-1 font-display text-lg font-black text-forest dark:text-white">Total: {money(calc.total)}</p>
              <p className="text-xs text-muted-foreground">Final amount is recalculated by the server. Reservation held 30 minutes during payment.</p>
            </div>
          )}
          {error && <p role="alert" className="rounded-xl border border-red-200 bg-red-50 p-3 text-sm font-semibold text-red-700 dark:border-red-900 dark:bg-red-950/40">{error}</p>}
          <button disabled={submitting} className="w-full rounded-full bg-brand py-3.5 font-display text-sm font-bold text-forest shadow-sm transition-colors hover:bg-forest hover:text-white disabled:opacity-60 dark:hover:bg-white dark:hover:text-forest">{submitting ? "Creating secure checkout…" : "Proceed to payment"}</button>
          <p className="text-center text-xs leading-relaxed text-muted-foreground">
            Pilot build — Stripe <span className="font-semibold text-forest dark:text-white">test mode</span>. Use card{" "}
            <span className="font-semibold tracking-wide text-forest dark:text-white">4242 4242 4242 4242</span>, any future expiry &amp; any 3-digit CVC. No real charge.
          </p>
        </form>
      </div>
    </div>
  );
}
