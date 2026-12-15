"use client";
import { useEffect, useState, type ReactNode } from "react";
import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import {
  LayoutDashboard,
  CalendarClock,
  Heart,
  UserRound,
  PlusCircle,
  Boxes,
  HandCoins,
  Users,
  ShieldCheck,
  CreditCard,
  Wrench,
  Menu,
  X,
} from "lucide-react";
import { useSession } from "@/lib/auth-client";
import { apiFetch } from "@/lib/api";
import { cn } from "cn";
import Avatar from "@/components/ui/avatar";

type Nav = {
  label: string;
  href: string;
  icon: React.ElementType;
  roles: string[];
};
const NAV: Nav[] = [
  {
    label: "Overview",
    href: "/dashboard",
    icon: LayoutDashboard,
    roles: ["customer", "owner", "admin"],
  },
  {
    label: "My Rentals",
    href: "/dashboard/my-rentals",
    icon: CalendarClock,
    roles: ["customer"],
  },
  {
    label: "Favorites",
    href: "/dashboard/favorites",
    icon: Heart,
    roles: ["customer"],
  },
  {
    label: "Add Equipment",
    href: "/dashboard/add-equipment",
    icon: PlusCircle,
    roles: ["owner"],
  },
  {
    label: "My Equipment",
    href: "/dashboard/my-equipment",
    icon: Boxes,
    roles: ["owner"],
  },
  {
    label: "My Equipment Rental",
    href: "/dashboard/owner-rentals",
    icon: HandCoins,
    roles: ["owner"],
  },
  {
    label: "All Users",
    href: "/dashboard/users",
    icon: Users,
    roles: ["admin"],
  },
  {
    label: "All Equipment",
    href: "/dashboard/all-equipment",
    icon: Wrench,
    roles: ["admin"],
  },
  {
    label: "All Rentals",
    href: "/dashboard/all-rentals",
    icon: CalendarClock,
    roles: ["admin"],
  },
  {
    label: "Payment Records",
    href: "/dashboard/payments",
    icon: CreditCard,
    roles: ["admin"],
  },
  {
    label: "My Profile",
    href: "/dashboard/profile",
    icon: UserRound,
    roles: ["customer", "owner", "admin"],
  },
];

export default function DashboardLayout({ children }: { children: ReactNode }) {
  const pathname = usePathname();
  const router = useRouter();
  const { data: session, isPending } = useSession();
  const [role, setRole] = useState<string | null>(null);
  const [open, setOpen] = useState(false);

  useEffect(() => {
    if (isPending) return;
    if (!session?.user) {
      router.replace(`/pages/log-in?redirect=${encodeURIComponent(pathname)}`);
      return;
    }
    apiFetch<{ role: string }>("/users/me")
      .then((u) => setRole(u.role || "customer"))
      .catch(() =>
        setRole(
          (session.user as unknown as { role?: string }).role || "customer",
        ),
      );
  }, [session?.user, isPending, pathname, router]);

  useEffect(() => {
    if (!role) return;
    const allowed = NAV.filter((n) => n.roles.includes(role)).map(
      (n) => n.href,
    );
    const isDashSub =
      pathname.startsWith("/dashboard/") && pathname !== "/dashboard";
    if (isDashSub && !allowed.includes(pathname)) router.replace("/dashboard");
  }, [role, pathname, router]);

  if (isPending || !role)
    return (
      <div className="mx-auto max-w-6xl px-4 pt-40 pb-24 text-center text-muted-foreground">
        Loading your dashboard…
      </div>
    );
  const items = NAV.filter((n) => n.roles.includes(role));
  const title =
    role === "admin"
      ? "Admin Dashboard"
      : role === "owner"
        ? "Owner Dashboard"
        : "Customer Dashboard";

  const sidebar = (
    <nav
      aria-label="Dashboard"
      className="flex h-full flex-col gap-1 rounded-3xl bg-forest p-4 text-white dark:bg-card dark:ring-1 dark:ring-white/10"
    >
      <div className="mb-4 flex items-center gap-3 rounded-2xl bg-white/8 p-3.5 ring-1 ring-white/10 dark:bg-white/5">
        <Avatar
          src={session?.user?.image}
          name={session?.user?.name}
          email={session?.user?.email}
          className="size-11 text-sm ring-2 ring-brand/60"
        />
        <div className="min-w-0">
          <p className="truncate font-display text-sm font-bold">
            {session?.user?.name}
          </p>
          <p className="truncate text-xs text-white/60">
            {session?.user?.email}
          </p>
          <span className="mt-1 inline-block rounded-full bg-brand px-2 py-0.5 text-[10px] font-bold uppercase tracking-wide text-forest">
            {role}
          </span>
        </div>
      </div>
      {items.map((n) => (
        <Link
          key={n.href}
          href={n.href}
          onClick={() => setOpen(false)}
          className={cn(
            "flex items-center gap-3 rounded-xl px-3.5 py-2.5 text-sm font-semibold transition-colors",
            pathname === n.href
              ? "bg-brand text-forest shadow-sm"
              : "text-white/80 hover:bg-white/10 hover:text-white dark:text-white/80",
          )}
        >
          <n.icon className="size-4.5 shrink-0" /> {n.label}
        </Link>
      ))}
      <p className="mt-auto hidden items-center gap-2 px-3 pt-6 text-[11px] text-white/50 lg:flex">
        <ShieldCheck className="size-4 text-brand" /> Role enforced on the
        server
      </p>
    </nav>
  );

  return (
    <div className="w-full px-4 pt-28 pb-16 sm:px-6 lg:px-8 lg:pt-36">
      <div className="mb-6 flex items-center justify-between gap-4">
        <div>
          <h1 className="heading-caps text-2xl text-forest dark:text-white sm:text-3xl">
            {title}
          </h1>
          <p className="text-sm text-muted-foreground">Signed in as {role}</p>
        </div>
        <button
          onClick={() => setOpen((v) => !v)}
          className="grid size-10 place-items-center rounded-full border border-border text-forest dark:text-white lg:hidden"
          aria-label="Toggle dashboard menu"
        >
          {open ? <X className="size-5" /> : <Menu className="size-5" />}
        </button>
      </div>
      <div className="grid gap-6 lg:grid-cols-[260px_1fr]">
        <aside className="hidden h-fit lg:block lg:sticky lg:top-32">
          {sidebar}
        </aside>
        {open && <aside className="lg:hidden">{sidebar}</aside>}
        <main className="min-w-0">{children}</main>
      </div>
    </div>
  );
}
