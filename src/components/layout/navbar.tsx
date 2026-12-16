"use client";
import { Suspense, useEffect, useRef, useState } from "react";
import Link from "next/link";
import {
  ChevronDown,
  LogOut,
  Menu,
  X,
  LayoutDashboard,
  Wrench,
} from "lucide-react";
import { cn } from "cn";
import ThemeToggle from "./theme-toggle";
import { signOut, useSession } from "@/lib/auth-client";
import toast from "react-hot-toast";
import { useRouter } from "next/navigation";
import { apiFetch } from "@/lib/api";
import Avatar from "@/components/ui/avatar";
import Logo from "./logo";

const links = [
  { label: "Home", href: "/" },
  { label: "All Equipment", href: "/equipment" },
  { label: "How it works", href: "/how-it-works" },
  { label: "About", href: "/about" },
  { label: "Contact", href: "/contact" },
];

export default function Navbar() {
  const [mobileOpen, setMobileOpen] = useState(false);
  const [menuOpen, setMenuOpen] = useState(false);
  const [fetchedRole, setFetchedRole] = useState<string | null>(null);
  const menuRef = useRef<HTMLDivElement>(null);
  const { data: session } = useSession();
  const router = useRouter();

  useEffect(() => {
    function onClick(e: MouseEvent) {
      if (menuRef.current && !menuRef.current.contains(e.target as Node))
        setMenuOpen(false);
    }
    document.addEventListener("mousedown", onClick);
    return () => document.removeEventListener("mousedown", onClick);
  }, []);

  useEffect(() => {
    if (!session?.user) return;
    apiFetch<{ role: string }>("/users/me")
      .then((u) => setFetchedRole(u.role || "customer"))
      .catch(() => {});
  }, [session?.user]);

  const handleSignOut = async () => {
    await signOut({
      fetchOptions: { onSuccess: () => router.push("/pages/log-in") },
    });
    toast.success("Signed out successfully!");
  };
  const role =
    fetchedRole ||
    (session?.user as unknown as { role?: string } | undefined)?.role ||
    "customer";
  const dashLabel =
    role === "admin"
      ? "Admin dashboard"
      : role === "owner"
        ? "Owner dashboard"
        : "My dashboard";

  return (
    <header className="fixed inset-x-0 top-0 z-50 border-b border-border bg-white/85 backdrop-blur-md dark:border-white/10 dark:bg-night/85">
      <div className="mx-auto flex h-[68px] max-w-7xl items-center justify-between gap-4 px-4 sm:px-6 lg:px-8">
        <Link
          href="/"
          aria-label="RentEquip home"
          className="text-forest dark:text-white"
        >
          <Logo />
        </Link>
        <nav className="hidden items-center gap-1 lg:flex" aria-label="Primary">
          <Suspense>
            {links.map((l) => (
              <Link
                key={l.href}
                href={l.href}
                className="rounded-full px-3.5 py-2 text-sm font-semibold text-forest/80 transition-colors hover:bg-muted hover:text-forest dark:text-white/80 dark:hover:bg-white/10 dark:hover:text-white"
              >
                {l.label}
              </Link>
            ))}
          </Suspense>
        </nav>
        <div className="flex items-center gap-2.5">
          <ThemeToggle />
          {session?.user ? (
            <div
              ref={menuRef}
              className="relative hidden items-center gap-2 lg:flex"
            >
              <Link
                href="/dashboard"
                className="rounded-full bg-forest px-4 py-2 text-sm font-bold text-white transition-colors hover:bg-brand hover:text-forest dark:bg-brand dark:text-forest dark:hover:bg-white"
              >
                <span className="inline-flex items-center gap-1.5">
                  <LayoutDashboard className="size-4" /> Dashboard
                </span>
              </Link>
              <button
                type="button"
                onClick={() => setMenuOpen((v) => !v)}
                aria-expanded={menuOpen}
                aria-haspopup="menu"
                className="flex items-center gap-2 rounded-full border border-border py-1 pr-2.5 pl-1 transition-colors hover:bg-muted dark:border-white/15 dark:hover:bg-white/10"
              >
                <Avatar
                  src={session.user.image}
                  name={session.user.name}
                  email={session.user.email}
                  className="size-8 text-xs"
                />
                <ChevronDown
                  className={cn(
                    "size-4 text-muted-foreground transition-transform",
                    menuOpen && "rotate-180",
                  )}
                />
              </button>
              {menuOpen && (
                <div
                  role="menu"
                  className="absolute right-0 top-full mt-2 w-64 overflow-hidden rounded-2xl border border-border bg-white shadow-xl dark:border-white/10 dark:bg-card"
                >
                  <div className="border-b border-border px-4 py-3.5 dark:border-white/10">
                    <p className="truncate font-display text-sm font-bold text-forest dark:text-white">
                      {session.user.name}
                    </p>
                    <p className="truncate text-xs text-muted-foreground">
                      {session.user.email}
                    </p>
                    <span className="mt-1.5 inline-block rounded-full bg-brand/20 px-2 py-0.5 text-[10px] font-bold uppercase tracking-wide text-forest dark:text-brand">
                      {role}
                    </span>
                  </div>
                  <Link
                    href="/dashboard"
                    role="menuitem"
                    onClick={() => setMenuOpen(false)}
                    className="flex items-center gap-2.5 px-4 py-2.5 text-sm font-medium text-forest transition-colors hover:bg-muted dark:text-white dark:hover:bg-white/10"
                  >
                    <LayoutDashboard className="size-4 text-brand" />{" "}
                    {dashLabel}
                  </Link>
                  <Link
                    href="/equipment"
                    role="menuitem"
                    onClick={() => setMenuOpen(false)}
                    className="flex items-center gap-2.5 px-4 py-2.5 text-sm font-medium text-forest transition-colors hover:bg-muted dark:text-white dark:hover:bg-white/10"
                  >
                    <Wrench className="size-4 text-brand" /> Browse equipment
                  </Link>
                  <button
                    onClick={handleSignOut}
                    className="flex w-full items-center gap-2.5 px-4 py-2.5 text-sm font-medium text-red-600 transition-colors hover:bg-red-50 dark:hover:bg-red-950/40"
                  >
                    <LogOut className="size-4" /> Log out
                  </button>
                </div>
              )}
            </div>
          ) : (
            <div className="hidden items-center gap-2 sm:flex">
              <Link
                href="/pages/log-in"
                className="rounded-full px-4 py-2 text-sm font-bold text-forest transition-colors hover:bg-muted dark:text-white dark:hover:bg-white/10"
              >
                Log in
              </Link>
              <Link
                href="/pages/sign-up"
                className="rounded-full bg-brand px-4.5 py-2 text-sm font-bold text-forest shadow-sm transition-colors hover:bg-forest hover:text-white dark:hover:bg-white dark:hover:text-forest"
              >
                Get started
              </Link>
            </div>
          )}
          <button
            type="button"
            onClick={() => setMobileOpen((v) => !v)}
            aria-label={mobileOpen ? "Close menu" : "Open menu"}
            className="grid size-10 place-items-center rounded-full border border-border text-forest dark:border-white/15 dark:text-white lg:hidden"
          >
            {mobileOpen ? (
              <X className="size-5" />
            ) : (
              <Menu className="size-5" />
            )}
          </button>
        </div>
      </div>
      {mobileOpen && (
        <nav
          aria-label="Mobile"
          className="border-t border-border bg-white px-4 pt-2 pb-5 dark:border-white/10 dark:bg-night lg:hidden"
        >
          {links.map((l) => (
            <Link
              key={l.href}
              href={l.href}
              onClick={() => setMobileOpen(false)}
              className="block rounded-xl px-3 py-3 text-[15px] font-semibold text-forest dark:text-white"
            >
              {l.label}
            </Link>
          ))}
          {session?.user ? (
            <>
              <Link
                href="/dashboard"
                onClick={() => setMobileOpen(false)}
                className="mt-2 flex items-center gap-2 rounded-xl bg-forest px-4 py-3 font-bold text-white dark:bg-white dark:text-forest"
              >
                <LayoutDashboard className="size-4" /> {dashLabel}{" "}
                <span className="text-xs opacity-70">({role})</span>
              </Link>
              <button
                onClick={() => {
                  setMobileOpen(false);
                  handleSignOut();
                }}
                className="mt-2 flex w-full items-center justify-center gap-2 rounded-xl border border-red-200 px-5 py-3 text-sm font-bold text-red-600 dark:border-red-900"
              >
                <LogOut size={16} /> Log out
              </button>
            </>
          ) : (
            <div className="mt-3 flex gap-2.5">
              <Link
                href="/pages/log-in"
                onClick={() => setMobileOpen(false)}
                className="flex-1 rounded-full border border-border px-6 py-3 text-center text-sm font-bold text-forest dark:border-white/15 dark:text-white"
              >
                Log in
              </Link>
              <Link
                href="/pages/sign-up"
                onClick={() => setMobileOpen(false)}
                className="flex-1 rounded-full bg-brand px-6 py-3 text-center text-sm font-bold text-forest"
              >
                Get started
              </Link>
            </div>
          )}
        </nav>
      )}
    </header>
  );
}
