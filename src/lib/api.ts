import { getClientToken } from "./getClientToken";

export const API_URL = (process.env.NEXT_PUBLIC_SERVER_URL || "http://localhost:5000").replace(/\/$/, "");

export async function apiFetch<T>(path: string, options: RequestInit = {}, auth = true): Promise<T> {
  const headers: Record<string, string> = { "Content-Type": "application/json", ...(options.headers as Record<string, string>) };
  if (auth) {
    const token = await getClientToken();
    if (token) headers.Authorization = `Bearer ${token}`;
  }
  const res = await fetch(`${API_URL}${path}`, { ...options, headers });
  const data = await res.json().catch(() => ({}));
  if (!res.ok) throw new Error((data as { message?: string }).message || `Request failed (${res.status})`);
  return data as T;
}

export const fmtDate = (d?: string) => (d ? new Date(d).toLocaleDateString("en-GB", { day: "numeric", month: "short", year: "numeric" }) : "-");
/**
 * Shared currency formatter — Bangladeshi Taka (BDT).
 * Uses en-BD digit grouping with the ৳ symbol, e.g. ৳1,500.00.
 * This is the ONLY place currency formatting is defined; use it everywhere
 * instead of hardcoding symbols or toLocaleString options.
 */
const bdtNumber = new Intl.NumberFormat("en-BD", {
  minimumFractionDigits: 2,
  maximumFractionDigits: 2,
});
export const money = (n?: number) => `৳${bdtNumber.format(Number(n || 0))}`;
export const formatCurrency = money;
