"use client";
import { useEffect, useState } from "react";
import toast from "react-hot-toast";
import { apiFetch, fmtDate } from "@/lib/api";
import {
  Badge,
  Empty,
  TableWrap,
  thCls,
  tdCls,
} from "@/components/dashboard/shared";
import Avatar from "@/components/ui/avatar";
import Skeleton from "@/components/ui/skeleton";

interface U {
  _id: string;
  name?: string;
  email?: string;
  role?: string;
  image?: string;
  createdAt?: string;
}
export default function AdminUsers() {
  const [rows, setRows] = useState<U[]>([]);
  const [loading, setLoading] = useState(true);
  const load = () =>
    apiFetch<U[]>("/users")
      .then(setRows)
      .catch(() => setRows([]))
      .finally(() => setLoading(false));
  useEffect(() => {
    load();
  }, []);
  async function changeRole(id: string, role: string) {
    try {
      await apiFetch(`/users/${id}/role`, {
        method: "PATCH",
        body: JSON.stringify({ role }),
      });
      toast.success("Role updated");
      load();
    } catch (e) {
      toast.error(e instanceof Error ? e.message : "Role change failed");
    }
  }
  if (loading) return <Skeleton className="h-64 w-full" />;
  if (!rows.length)
    return (
      <Empty title="No users found" text="Registered users will appear here." />
    );
  return (
    <TableWrap>
      <thead>
        <tr>
          {["User", "Email", "Role", "Registered", "Change Role"].map((h) => (
            <th key={h} className={thCls}>
              {h}
            </th>
          ))}
        </tr>
      </thead>
      <tbody>
        {rows.map((u) => (
          <tr key={u._id}>
            <td className={tdCls}>
              <span className="flex items-center gap-2">
                <Avatar
                  src={u.image}
                  name={u.name}
                  email={u.email}
                  className="size-8 text-[11px]"
                />
                <span className="font-bold">{u.name || "—"}</span>
              </span>
            </td>
            <td className={tdCls}>{u.email}</td>
            <td className={tdCls}>
              <Badge value={u.role || "customer"} />
            </td>
            <td className={tdCls}>{fmtDate(u.createdAt)}</td>
            <td className={tdCls}>
              <select
                value={u.role || "customer"}
                onChange={(e) => changeRole(u._id, e.target.value)}
                className="h-9 rounded-full border border-input bg-white px-3 text-sm text-forest outline-none focus:ring-2 focus:ring-brand/50 dark:bg-transparent dark:text-white"
                aria-label={`Change role for ${u.email}`}
              >
                <option value="customer">customer</option>
                <option value="owner">owner</option>
                <option value="admin">admin</option>
              </select>
            </td>
          </tr>
        ))}
      </tbody>
    </TableWrap>
  );
}
