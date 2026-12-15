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
 * Shared currency formatter — US dollars (USD).
 * Stripe Checkout charges USD (see server `currency: "usd"`), so the UI
 * MUST display USD too — displaying ৳ while charging $ would charge the
 * same numeric amount in dollars. This is the ONLY place currency
 * formatting is defined; use it everywhere instead of hardcoding symbols.
 */
const usdNumber = new Intl.NumberFormat("en-US", {
  minimumFractionDigits: 2,
  maximumFractionDigits: 2,
});
export const money = (n?: number) => `$${usdNumber.format(Number(n || 0))}`;
export const formatCurrency = money;
