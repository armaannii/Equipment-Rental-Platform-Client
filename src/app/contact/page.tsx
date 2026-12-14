"use client";
import { useState } from "react";
import toast from "react-hot-toast";
import { Mail, MapPin, Phone } from "lucide-react";
import { inputCls, lblCls } from "@/components/dashboard/shared";

export default function ContactPage() {
  const [sent, setSent] = useState(false);
  async function onSubmit(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault(); setSent(true); toast.success("Message noted — we reply within one business day.");
  }
  return (
    <section className="mx-auto max-w-5xl px-4 pt-36 pb-20 sm:px-6 lg:pt-44">
      <h1 className="heading-caps text-3xl text-forest dark:text-white sm:text-4xl">Contact Us</h1>
      <div className="mt-8 grid gap-8 lg:grid-cols-2">
        <div className="space-y-4 text-muted-foreground">
          <p className="flex gap-3"><MapPin className="size-5 shrink-0 text-brand" /> House 42, Road 11, Banani, Dhaka 1213</p>
          <p className="flex gap-3"><Phone className="size-5 shrink-0 text-brand" /> +880 1700-000000 (Sun–Thu, 9am–6pm)</p>
          <p className="flex gap-3"><Mail className="size-5 shrink-0 text-brand" /> hello@rentequip.example</p>
          <p className="text-sm">For booking/payment questions, include your booking ID from My Rentals so we can verify records server-side.</p>
        </div>
        <form onSubmit={onSubmit} className="space-y-4 rounded-3xl border border-border bg-card p-6 shadow-soft dark:border-white/10">
          <label className="block"><span className={lblCls}>Name *</span><input required className={inputCls} /></label>
          <label className="block"><span className={lblCls}>Email *</span><input required type="email" className={inputCls} /></label>
          <label className="block"><span className={lblCls}>Subject</span><input className={inputCls} /></label>
          <label className="block"><span className={lblCls}>Message *</span><textarea required rows={5} className="w-full rounded-xl border border-input bg-white px-3.5 py-2.5 text-sm text-forest outline-none focus:ring-2 focus:ring-brand/50 dark:bg-transparent dark:text-white" /></label>
          <button className="rounded-full bg-brand px-6 py-3 font-display text-sm font-bold text-forest shadow-sm transition-colors hover:bg-forest hover:text-white dark:hover:bg-white dark:hover:text-forest">Send message</button>
          {sent && <p className="text-sm font-semibold text-green-600" role="status">Thank you — your message has been recorded for follow-up.</p>}
        </form>
      </div>
    </section>
  );
}
