import { getClientToken } from "./getClientToken";

export const API_URL = (
  process.env.NEXT_PUBLIC_SERVER_URL || "http://localhost:5000"
).replace(/\/$/, "");

export async function apiFetch<T>(
  path: string,
  options: RequestInit = {},
  auth = true,
): Promise<T> {
  const headers: Record<string, string> = {
    "Content-Type": "application/json",
    ...(options.headers as Record<string, string>),
  };
  if (auth) {
    const token = await getClientToken();
    if (token) headers.Authorization = `Bearer ${token}`;
  }
  const res = await fetch(`${API_URL}${path}`, { ...options, headers });
  const data = await res.json().catch(() => ({}));
  if (!res.ok)
    throw new Error(
      (data as { message?: string }).message ||
        `Request failed (${res.status})`,
    );
  return data as T;
}

export const fmtDate = (d?: string) =>
  d
    ? new Date(d).toLocaleDateString("en-GB", {
        day: "numeric",
        month: "short",
        year: "numeric",
      })
    : "-";


// Current charge currency is BDT (server Stripe `currency: "bdt"`, exponent 2).
// Legacy USD records are formatted as USD when their currency is passed, so
// historical amounts are never mislabeled. Only place currency format is defined.
const bdtNumber = new Intl.NumberFormat("en-BD", {
  minimumFractionDigits: 2,
  maximumFractionDigits: 2,
});
const usdNumber = new Intl.NumberFormat("en-US", {
  minimumFractionDigits: 2,
  maximumFractionDigits: 2,
});

export const money = (n?: number, currency = "bdt") =>
  currency?.toLowerCase() === "usd"
    ? `$${usdNumber.format(Number(n || 0))}`
    : `৳${bdtNumber.format(Number(n || 0))}`;
export const formatCurrency = money;
