"use client";
import { useEffect, useState } from "react";
import toast from "react-hot-toast";
import { Mail, MapPin, Pencil, Phone, ShieldCheck, UserRound, X } from "lucide-react";
import { apiFetch } from "@/lib/api";
import { authClient, useSession } from "@/lib/auth-client";
import { inputCls, lblCls } from "@/components/dashboard/shared";
import Avatar from "@/components/ui/avatar";
import Skeleton from "@/components/ui/skeleton";
import { cn } from "cn";

interface Me { name: string; email: string; image?: string; role: string; phone?: string; address?: string }

const ROLE_LABELS: Record<string, string> = {
  customer: "Customer",
  owner: "Equipment Owner",
  admin: "Administrator",
};

export default function ProfilePage() {
  const { data: session } = useSession();
  const [me, setMe] = useState<Me | null>(null);
  const [loading, setLoading] = useState(true);
  const [editing, setEditing] = useState(false);
  const [form, setForm] = useState({ name: "", image: "", phone: "", address: "" });
  const [saving, setSaving] = useState(false);

  useEffect(() => {
    apiFetch<Me>("/users/me")
      .then((u) => {
        setMe(u);
        setForm({ name: u.name || "", image: u.image || "", phone: u.phone || "", address: u.address || "" });
      })
      .catch(() => { })
      .finally(() => setLoading(false));
  }, []);

  const displayName = me?.name || session?.user?.name || "Your account";
  const displayEmail = me?.email || session?.user?.email || "";
  const displayImage = editing ? form.image || me?.image || session?.user?.image : me?.image || session?.user?.image;
  const roleLabel = ROLE_LABELS[me?.role || "customer"] || "Customer";

  function openEditor() {
    setForm({
      name: me?.name || session?.user?.name || "",
      image: me?.image || session?.user?.image || "",
      phone: me?.phone || "",
      address: me?.address || "",
    });
    setEditing(true);
  }

  function cancel() {
    setForm({
      name: me?.name || "",
      image: me?.image || "",
      phone: me?.phone || "",
      address: me?.address || "",
    });
    setEditing(false);
  }

  async function save(e: React.FormEvent) {
    e.preventDefault();
    setSaving(true);
    try {
      const u = await apiFetch<Me>("/users/me", { method: "PATCH", body: JSON.stringify(form) });
      setMe(u);
      setForm({ name: u.name || form.name, image: u.image || form.image, phone: u.phone ?? form.phone, address: u.address ?? form.address });
      // Keep the Better Auth session (navbar/dashboard avatar & name) in sync
      // with the API profile; failure here is non-fatal (API copy is saved).
      try { await authClient.updateUser({ name: form.name, image: form.image || undefined }); } catch { /* session refreshes on next sign-in */ }
      setEditing(false);
      toast.success("Profile updated");
    } catch (err) {
      toast.error(err instanceof Error ? err.message : "Update failed");
    } finally {
      setSaving(false);
    }
  }

  const set = (k: string) => (e: React.ChangeEvent<HTMLInputElement>) => setForm((f) => ({ ...f, [k]: e.target.value }));

  if (loading) return <Skeleton className="mx-auto h-80 w-full max-w-3xl rounded-3xl" />;

  const infoRows: Array<{ icon: React.ElementType; label: string; value?: string }> = [
    { icon: UserRound, label: "Full name", value: displayName },
    { icon: Mail, label: "Email address", value: displayEmail },
    { icon: Phone, label: "Phone number", value: me?.phone },
    { icon: MapPin, label: "Address", value: me?.address },
    { icon: ShieldCheck, label: "Account role", value: roleLabel },
  ];

  return (
    <div className="mx-auto w-full max-w-3xl overflow-hidden rounded-3xl border border-border bg-card shadow-soft dark:border-white/10">
      {/* Header */}
      <div className="bg-forest px-6 pt-8 pb-16 text-white sm:px-8 dark:bg-card dark:ring-1 dark:ring-white/10">
        <div className="flex flex-wrap items-start justify-between gap-4">
          <div className="flex items-center gap-5">
            <Avatar
              src={displayImage}
              name={displayName}
              email={displayEmail}
              className="size-24 shrink-0 text-2xl ring-4 ring-brand/70 dark:ring-brand/50"
            />
            <div className="min-w-0 pt-1">
              <h2 className="truncate font-display text-2xl font-black">{displayName}</h2>
              <p className="mt-1 truncate text-sm text-white/70">{displayEmail}</p>
              <span className="mt-2.5 inline-flex items-center gap-1.5 rounded-full bg-brand px-3 py-1 text-[11px] font-bold tracking-wide text-forest uppercase">
                <ShieldCheck className="size-3.5" /> {roleLabel}
              </span>
            </div>
          </div>
          {!editing && (
            <button
              type="button"
              onClick={openEditor}
              className="inline-flex items-center gap-2 rounded-full bg-brand px-5 py-2.5 font-display text-sm font-bold text-forest shadow-sm transition-colors hover:bg-white dark:hover:bg-brand dark:hover:text-forest"
            >
              <Pencil className="size-4" /> Update Profile
            </button>
          )}
        </div>
      </div>

      {/* Profile information */}
      <div className="px-6 pb-8 sm:px-8">
        <dl className="-mt-8 grid gap-4 rounded-2xl border border-border bg-card p-5 shadow-soft sm:grid-cols-2 dark:border-white/10">
          {infoRows.map(({ icon: Icon, label, value }) => (
            <div key={label} className="flex items-start gap-3">
              <span className="grid size-10 shrink-0 place-items-center rounded-xl bg-brand/15 text-forest dark:text-brand">
                <Icon className="size-4.5" />
              </span>
              <span className="min-w-0 pt-0.5">
                <dt className="text-[11px] font-bold tracking-wide text-muted-foreground uppercase">{label}</dt>
                <dd className={cn("mt-0.5 font-semibold break-words text-forest dark:text-white", !value && "font-medium text-muted-foreground italic")}>
                  {value || "Not provided"}
                </dd>
              </span>
            </div>
          ))}
        </dl>

        {/* Update form — shown only after clicking "Update Profile" */}
        {editing && (
          <form onSubmit={save} className="mt-6 rounded-2xl border border-dashed border-border p-5 sm:p-6 dark:border-white/15">
            <div className="flex items-center justify-between gap-3">
              <h3 className="font-display text-lg font-bold text-forest dark:text-white">Update your profile</h3>
              <button
                type="button"
                onClick={cancel}
                aria-label="Cancel editing"
                className="grid size-8 shrink-0 place-items-center rounded-full border border-border text-forest transition-colors hover:bg-muted dark:border-white/15 dark:text-white dark:hover:bg-white/10"
              >
                <X className="size-4" />
              </button>
            </div>
            <div className="mt-4 grid gap-4 sm:grid-cols-2">
              <label className="block">
                <span className={lblCls}>Full name</span>
                <input required value={form.name} onChange={set("name")} className={inputCls} placeholder="Your name" />
              </label>
              <label className="block">
                <span className={lblCls}>Phone number</span>
                <input value={form.phone} onChange={set("phone")} className={inputCls} placeholder="+8801…" />
              </label>
              <label className="block sm:col-span-2">
                <span className={lblCls}>Profile image URL</span>
                <input value={form.image} onChange={set("image")} className={inputCls} placeholder="https://…" />
              </label>
              <label className="block sm:col-span-2">
                <span className={lblCls}>Address</span>
                <input value={form.address} onChange={set("address")} className={inputCls} placeholder="House, road, city" />
              </label>
            </div>
            <p className="mt-3 text-xs text-muted-foreground">Email address and account role can&apos;t be changed here — contact support if either is wrong.</p>
            <div className="mt-5 flex flex-wrap gap-3">
              <button
                type="submit"
                disabled={saving}
                className="rounded-full bg-brand px-6 py-2.5 font-display text-sm font-bold text-forest shadow-sm transition-colors hover:bg-forest hover:text-white disabled:opacity-60 dark:hover:bg-white dark:hover:text-forest"
              >
                {saving ? "Saving…" : "Save changes"}
              </button>
              <button
                type="button"
                onClick={cancel}
                className="rounded-full border border-border px-6 py-2.5 font-display text-sm font-bold text-forest transition-colors hover:bg-muted dark:border-white/15 dark:text-white dark:hover:bg-white/10"
              >
                Cancel
              </button>
            </div>
          </form>
        )}
      </div>
    </div>
  );
}
