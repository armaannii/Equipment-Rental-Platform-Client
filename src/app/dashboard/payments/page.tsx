"use client";
import { useEffect, useState } from "react";
import { apiFetch, fmtDate, money } from "@/lib/api";
import type { Payment } from "@/lib/type";
import {
  Badge,
  Empty,
  TableWrap,
  thCls,
  tdCls,
} from "@/components/dashboard/shared";
import Skeleton from "@/components/ui/skeleton";

export default function AdminPayments() {
  const [rows, setRows] = useState<Payment[]>([]);
  const [loading, setLoading] = useState(true);
  useEffect(() => {
    apiFetch<Payment[]>("/payments/admin")
      .then(setRows)
      .catch(() => setRows([]))
      .finally(() => setLoading(false));
  }, []);
  if (loading) return <Skeleton className="h-64 w-full" />;
  if (!rows.length)
    return (
      <Empty
        title="No payment records yet"
        text="Verified Stripe payments (via webhook) will appear here."
      />
    );
  return (
    <TableWrap>
      <thead>
        <tr>
          {[
            "Customer",
            "Equipment",
            "Booking ID",
            "Checkout Session",
            "Payment Intent",
            "Amount",
            "Currency",
            "Status",
            "Refund",
            "Date",
          ].map((h) => (
            <th key={h} className={thCls}>
              {h}
            </th>
          ))}
        </tr>
      </thead>
      <tbody>
        {rows.map((p) => (
          <tr key={p._id}>
            <td className={tdCls}>{p.customerEmail}</td>
            <td className={tdCls}>{p.equipmentName}</td>
            <td className={tdCls}>
              <span className="break-all text-xs">
                {String(p.bookingId || "")}
              </span>
            </td>
            <td className={tdCls}>
              <span className="break-all text-xs">{p.checkoutSessionId}</span>
            </td>
            <td className={tdCls}>
              <span className="break-all text-xs">
                {p.paymentIntentId || "—"}
              </span>
            </td>
            <td className={tdCls}>{money(p.amount, p.currency)}</td>
            <td className={tdCls}>{(p.currency || "bdt").toUpperCase()}</td>
            <td className={tdCls}>
              <Badge value={p.status} />
            </td>
            <td className={tdCls}>
              {p.refundStatus ? (
                <>
                  <Badge value={p.refundStatus === "succeeded" ? "refunded" : p.refundStatus === "pending" ? "refund_pending" : "failed"} />
                  {p.refundId && <span className="mt-1 block max-w-[160px] truncate font-mono text-[10px] text-muted-foreground" title={p.refundId}>{p.refundId}</span>}
                </>
              ) : (
                <span className="text-muted-foreground">—</span>
              )}
            </td>
            <td className={tdCls}>{fmtDate(p.createdAt)}</td>
          </tr>
        ))}
      </tbody>
    </TableWrap>
  );
}
