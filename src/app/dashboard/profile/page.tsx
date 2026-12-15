"use client";
import { useEffect, useState } from "react";
import toast from "react-hot-toast";
import { apiFetch } from "@/lib/api";
import { authClient, useSession } from "@/lib/auth-client";
import { inputCls, lblCls } from "@/components/dashboard/shared";
import Avatar from "@/components/ui/avatar";

interface Me { name: string; email: string; image?: string; role: string; phone?: string; address?: string }
export default function ProfilePage() {
  const { data: session } = useSession();
  const [me, setMe] = useState<Me | null>(null);
  const [form, setForm] = useState({ name: "", image: "", phone: "", address: "" });
  const [saving, setSaving] = useState(false);
  useEffect(() => {
    apiFetch<Me>("/users/me").then(u => { setMe(u); setForm({ name: u.name || "", image: u.image || "", phone: u.phone || "", address: u.address || "" }); }).catch(() => {});
  }, []);
  async function save(e: React.FormEvent) {
    e.preventDefault(); setSaving(true);
    try {
      const u = await apiFetch<Me>("/users/me", { method: "PATCH", body: JSON.stringify(form) });
      setMe(u);
      // Keep the Better Auth session (navbar/dashboard avatar & name) in sync
      // with the API profile; failure here is non-fatal (API copy is saved).
      try { await authClient.updateUser({ name: form.name, image: form.image || undefined }); } catch { /* session refreshes on next sign-in */ }
      toast.success("Profile updated");
    }
    catch (err) { toast.error(err instanceof Error ? err.message : "Update failed"); }
    finally { setSaving(false); }
  }
  const set = (k: string) => (e: React.ChangeEvent<HTMLInputElement>) => setForm(f => ({ ...f, [k]: e.target.value }));
  return (
    <div className="max-w-xl rounded-3xl border border-border bg-card p-6 shadow-soft dark:border-white/10">
      <div className="flex items-center gap-4">
        <Avatar src={form.image || session?.user?.image} name={me?.name || form.name || session?.user?.name} email={me?.email || session?.user?.email} className="size-16 text-xl ring-1 ring-border" />
        <div><p className="font-display text-xl font-bold text-forest dark:text-white">{me?.name || session?.user?.name}</p><p className="text-sm text-muted-foreground">{me?.email || session?.user?.email}</p><span className="mt-1 inline-block bg-brand px-2 py-0.5 text-[10px] font-bold uppercase text-forest">{me?.role || "customer"}</span></div>
      </div>
      <form onSubmit={save} className="mt-6 space-y-4">
        <label className="block"><span className={lblCls}>Name</span><input value={form.name} onChange={set("name")} className={inputCls} /></label>
        <label className="block"><span className={lblCls}>Profile Image URL</span><input value={form.image} onChange={set("image")} className={inputCls} placeholder="https://…" /></label>
        <label className="block"><span className={lblCls}>Phone Number</span><input value={form.phone} onChange={set("phone")} className={inputCls} placeholder="+880…" /></label>
        <label className="block"><span className={lblCls}>Address</span><input value={form.address} onChange={set("address")} className={inputCls} placeholder="House, road, city" /></label>
        <button disabled={saving} className="rounded-full bg-brand px-6 py-2.5 font-display text-sm font-bold text-forest shadow-sm transition-colors hover:bg-forest hover:text-white disabled:opacity-60 dark:hover:bg-white dark:hover:text-forest">{saving ? "Saving…" : "Update profile"}</button>
      </form>
    </div>
  );
}
