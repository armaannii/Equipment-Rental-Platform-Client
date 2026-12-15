"use client";
import { useState } from "react";
import toast from "react-hot-toast";
import { Mail, MapPin, Phone } from "lucide-react";
import { inputCls, lblCls } from "@/components/dashboard/shared";
import { API_URL } from "@/lib/api";

export default function ContactPage() {
  const [form, setForm] = useState({ name: "", email: "", subject: "", message: "" });
  const [sending, setSending] = useState(false);
  const [sent, setSent] = useState(false);
  const set = (k: string) => (e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement>) =>
    setForm(f => ({ ...f, [k]: e.target.value }));

  async function onSubmit(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    setSending(true);
    try {
      const res = await fetch(`${API_URL}/contact`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(form),
      });
      const data = await res.json().catch(() => ({}));
      if (!res.ok) throw new Error(data.message || "Could not send your message");
      setSent(true);
      setForm({ name: "", email: "", subject: "", message: "" });
      toast.success("Message sent — we reply within one business day.");
    } catch (err) {
      toast.error(err instanceof Error ? err.message : "Could not send your message. Please try again.");
    } finally {
      setSending(false);
    }
  }
  return (
    <section className="mx-auto max-w-5xl px-4 pt-36 pb-20 sm:px-6 lg:px-8 lg:pt-44">
      <h1 className="heading-caps text-3xl text-forest dark:text-white sm:text-4xl">Contact Us</h1>
      <div className="mt-8 grid gap-8 lg:grid-cols-2">
        <div className="space-y-4 text-muted-foreground">
          <p className="flex gap-3"><MapPin className="size-5 shrink-0 text-brand" /> House 42, Road 11, Banani, Dhaka 1213</p>
          <p className="flex gap-3"><Phone className="size-5 shrink-0 text-brand" /> +880 1700-000000 (Sun–Thu, 9am–6pm)</p>
          <p className="flex gap-3"><Mail className="size-5 shrink-0 text-brand" /> hello@rentequip.example</p>
          <p className="text-sm">For booking/payment questions, include your booking ID from My Rentals so we can verify records server-side.</p>
        </div>
        <form onSubmit={onSubmit} className="space-y-4 rounded-3xl border border-border bg-card p-6 shadow-soft dark:border-white/10">
          <label className="block"><span className={lblCls}>Name *</span><input required value={form.name} onChange={set("name")} className={inputCls} /></label>
          <label className="block"><span className={lblCls}>Email *</span><input required type="email" value={form.email} onChange={set("email")} className={inputCls} /></label>
          <label className="block"><span className={lblCls}>Subject</span><input value={form.subject} onChange={set("subject")} className={inputCls} /></label>
          <label className="block"><span className={lblCls}>Message *</span><textarea required rows={5} value={form.message} onChange={set("message")} className="w-full rounded-xl border border-input bg-white px-3.5 py-2.5 text-sm text-forest outline-none focus:ring-2 focus:ring-brand/50 dark:bg-transparent dark:text-white" /></label>
          <button disabled={sending} className="rounded-full bg-brand px-6 py-3 font-display text-sm font-bold text-forest shadow-sm transition-colors hover:bg-forest hover:text-white dark:hover:bg-white dark:hover:text-forest disabled:opacity-60">{sending ? "Sending…" : "Send message"}</button>
          {sent && <p className="text-sm font-semibold text-green-600" role="status">Thank you — your message has been recorded for follow-up.</p>}
        </form>
      </div>
    </section>
  );
}
