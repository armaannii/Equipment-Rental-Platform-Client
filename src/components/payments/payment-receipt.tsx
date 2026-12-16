"use client";
import { Download, Printer } from "lucide-react";
import { fmtDate, money } from "@/lib/api";
import type { PaymentReceipt as Receipt } from "@/lib/type";
import { LogoMark } from "@/components/layout/logo";
import { cn } from "cn";

const fmtDateTime = (d?: string) =>
  d
    ? new Date(d).toLocaleString("en-GB", {
        day: "numeric",
        month: "short",
        year: "numeric",
        hour: "2-digit",
        minute: "2-digit",
      })
    : "-";

const esc = (v: unknown) =>
  String(v ?? "").replace(
    /[&<>"']/g,
    (c) =>
      ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" })[
        c
      ] as string,
  );

const LOGO_SVG = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 48 48" width="40" height="40"><rect width="48" height="48" rx="11" fill="#f5a400"/><path d="M14 38V10h12.2c5.6 0 9.8 3.9 9.8 9s-4.2 9-9.8 9H21v10z" fill="#14213d"/><path d="M22.5 25.5 38 38h-8.5l-10-10.5z" fill="#14213d"/><polygon points="25,19 26.5,16.4 29.5,16.4 31,19 29.5,21.6 26.5,21.6" fill="#f5a400"/></svg>`;

function downloadReceipt(r: Receipt) {
  const duration = r.rentalDays != null ? `${r.rentalDays} day(s)` : "";
  const rows: Array<[string, string]> = [
    ["Receipt ID", r.receiptId],
    ["Booking ID", r.bookingId],
    ["Customer", `${r.customerName} (${r.customerEmail})`],
    ...(r.contactNumber
      ? [["Phone", r.contactNumber] as [string, string]]
      : []),
    [
      "Rental Period",
      `${fmtDate(r.startDate)} → ${fmtDate(r.endDate)}${duration ? ` (${duration})` : ""}`,
    ],
    ["Quantity", `${r.quantity} unit${r.quantity === 1 ? "" : "s"}`],
    ["Payment Date", fmtDateTime(r.paymentDate)],
    ["Payment Method", `${r.paymentMethod} Checkout`],
    ["Transaction Reference", r.transactionId],
    ...(r.paymentIntentId
      ? [["Payment Intent", r.paymentIntentId] as [string, string]]
      : []),
    ["Currency", r.currency.toUpperCase()],
    ["Payment Status", "PAID"],
  ];
  const html = `<!doctype html>
<html lang="en"><head><meta charset="utf-8"><title>RentEquip Payment Receipt ${esc(r.receiptId)}</title>
<style>
body{font-family:Arial,Helvetica,sans-serif;margin:40px auto;max-width:720px;color:#14213d;padding:0 20px}
header{display:flex;align-items:center;gap:12px;border-bottom:3px solid #f5a400;padding-bottom:16px}
.brand{font-size:22px;font-weight:900}.paid{margin-left:auto;background:#059669;color:#fff;font-weight:700;padding:6px 14px;border-radius:999px;font-size:13px;letter-spacing:.08em}
h1{font-size:20px;margin:24px 0 4px}.muted{color:#63707f;font-size:13px}
table{width:100%;border-collapse:collapse;margin-top:18px;font-size:14px}
td{padding:9px 6px;border-bottom:1px solid #e3e0d8}td:first-child{color:#63707f;width:38%}
.total td{font-size:18px;font-weight:800;border-bottom:none;border-top:2px dashed #14213d}
footer{margin-top:28px;color:#63707f;font-size:12px}
</style></head><body>
<header>${LOGO_SVG}<span class="brand">RentEquip</span><span class="paid">PAID</span></header>
<h1>Payment Receipt</h1>
<p class="muted">Equipment: ${esc(r.equipmentName)}</p>
<table>${rows.map(([k, v]) => `<tr><td>${esc(k)}</td><td><strong>${esc(v)}</strong></td></tr>`).join("")}
<tr class="total"><td>Total Amount Paid</td><td>${esc(money(r.totalAmount, r.currency))} (${esc(r.currency.toUpperCase())})</td></tr></table>
<footer>Thank you for renting with RentEquip. This receipt was generated from your verified Stripe payment record. Booking status: ${esc(r.bookingStatus)}.</footer>
</body></html>`;
  const blob = new Blob([html], { type: "text/html;charset=utf-8" });
  const url = URL.createObjectURL(blob);
  const a = document.createElement("a");
  a.href = url;
  a.download = `rentequip-receipt-${r.receiptId}.html`;
  a.click();
  setTimeout(() => URL.revokeObjectURL(url), 1000);
}

export default function PaymentReceipt({ receipt }: { receipt: Receipt }) {
  const r = receipt;
  const durationText =
    r.rentalDays != null
      ? `${r.rentalDays} day(s) · ${r.rentalType || "Rental"}`
      : r.rentalType || "-";
  const fields: Array<[string, string]> = [
    ["Receipt ID", r.receiptId],
    ["Booking ID", r.bookingId],
    ["Customer", r.customerName || "-"],
    ["Email", r.customerEmail || "-"],
    ...(r.contactNumber
      ? [["Phone", r.contactNumber] as [string, string]]
      : []),
    ["Rental Start Date", fmtDate(r.startDate)],
    ["Rental End Date", fmtDate(r.endDate)],
    ["Rental Duration", durationText],
    ["Quantity", `${r.quantity} unit${r.quantity === 1 ? "" : "s"}`],
    ["Payment Date", fmtDateTime(r.paymentDate)],
    ["Payment Method", `${r.paymentMethod} Checkout`],
    ["Stripe Transaction", r.transactionId || "-"],
    ...(r.paymentIntentId
      ? [["Payment Intent", r.paymentIntentId] as [string, string]]
      : []),
  ];
  return (
    <div
      id="payment-receipt-print"
      className="overflow-hidden rounded-3xl border border-border bg-card text-left shadow-soft dark:border-white/10"
    >
      <div className="flex items-center gap-3 border-b-[3px] border-brand px-6 py-4">
        <LogoMark className="size-10" />
        <div className="min-w-0">
          <p className="font-display text-lg leading-none font-black text-forest dark:text-white">
            Rent<span className="text-brand">Equip</span>
          </p>
          <p className="mt-1 text-[11px] font-bold tracking-[0.18em] text-muted-foreground uppercase">
            Payment Receipt
          </p>
        </div>
        <span className="ml-auto shrink-0 rounded-full bg-emerald-600 px-3.5 py-1.5 text-xs font-black tracking-widest text-white uppercase">
          Paid
        </span>
      </div>

      <div className="px-6 py-5">
        <div className="flex items-center gap-4">
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img
            src={
              r.equipmentImage ||
              "https://images.pexels.com/photos/1216589/pexels-photo-1216589.jpeg?auto=compress&cs=tinysrgb&w=400"
            }
            alt={r.equipmentName}
            className="size-16 shrink-0 rounded-2xl object-cover"
          />
          <div className="min-w-0">
            <p className="truncate font-display text-lg font-bold text-forest dark:text-white">
              {r.equipmentName}
            </p>
            <p className="text-sm text-muted-foreground">
              {durationText} · Qty {r.quantity}
            </p>
          </div>
        </div>

        <dl className="mt-5 divide-y divide-border dark:divide-white/10">
          {fields.map(([k, v]) => (
            <div
              key={k}
              className="flex items-start justify-between gap-4 py-2"
            >
              <dt className="shrink-0 text-sm text-muted-foreground">{k}</dt>
              <dd
                className={cn(
                  "text-right text-sm font-semibold break-all text-forest dark:text-white",
                  k.includes("ID") ||
                    k.includes("Transaction") ||
                    k.includes("Intent")
                    ? "font-mono text-xs leading-relaxed"
                    : "",
                )}
              >
                {v}
              </dd>
            </div>
          ))}
        </dl>

        <div className="mt-3 flex items-end justify-between gap-4 border-t-2 border-dashed border-forest/40 pt-4 dark:border-white/25">
          <span className="text-sm font-bold tracking-wide text-muted-foreground uppercase">
            Total Amount Paid
          </span>
          <span className="text-right">
            <span className="font-display text-2xl font-black text-forest dark:text-brand">
              {money(r.totalAmount, r.currency)}
            </span>{" "}
            <span className="text-sm font-bold text-muted-foreground">
              ({r.currency.toUpperCase()})
            </span>
          </span>
        </div>
        <p className="mt-3 text-xs text-muted-foreground">
          Booking status:{" "}
          <span className="font-semibold text-forest capitalize dark:text-white">
            {r.bookingStatus.replace(/_/g, " ")}
          </span>{" "}
          · Thank you for renting with RentEquip.
        </p>
      </div>

      <div className="flex flex-wrap gap-3 border-t border-border bg-mist/60 px-6 py-4 print:hidden dark:border-white/10 dark:bg-muted/20">
        <button
          type="button"
          onClick={() => downloadReceipt(r)}
          className="inline-flex items-center gap-2 rounded-full bg-brand px-5 py-2.5 font-display text-sm font-bold text-forest shadow-sm transition-colors hover:bg-forest hover:text-white dark:hover:bg-white dark:hover:text-forest"
        >
          <Download className="size-4" /> Download Receipt
        </button>
        <button
          type="button"
          onClick={() => window.print()}
          className="inline-flex items-center gap-2 rounded-full border border-border px-5 py-2.5 font-display text-sm font-bold text-forest transition-colors hover:bg-muted dark:border-white/15 dark:text-white dark:hover:bg-white/10"
        >
          <Printer className="size-4" /> Print Receipt
        </button>
      </div>
    </div>
  );
}
