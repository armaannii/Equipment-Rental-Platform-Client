import Link from "next/link";
import { Mail, MapPin, Phone, Wrench } from "lucide-react";
const COLUMNS = [
  { title: "Explore", links: [{ label: "All equipment", href: "/equipment" }, { label: "How it works", href: "/how-it-works" }, { label: "About us", href: "/about" }, { label: "Contact", href: "/contact" }] },
  { title: "Renting", links: [{ label: "My rentals", href: "/dashboard/my-rentals" }, { label: "Favorites", href: "/dashboard/favorites" }, { label: "Become an owner", href: "/pages/sign-up" }] },
  { title: "Account", links: [{ label: "Log in", href: "/pages/log-in" }, { label: "Register", href: "/pages/sign-up" }, { label: "Dashboard", href: "/dashboard" }] },
];
const YEAR = new Date().getFullYear();
export default function Footer() {
  return (
    <footer className="bg-night text-white">
      <div className="mx-auto max-w-7xl px-4 py-14 sm:px-6 lg:px-8">
        <div className="grid gap-10 md:grid-cols-2 lg:grid-cols-12">
          <div className="lg:col-span-5">
            <Link href="/" className="flex items-center gap-2.5">
              <span className="grid size-9 place-items-center rounded-xl bg-brand text-forest"><Wrench className="size-5" strokeWidth={2.4} /></span>
              <span className="font-display text-lg font-black tracking-tight">Rent<span className="text-brand">Equip</span></span>
            </Link>
            <p className="mt-4 max-w-sm text-sm leading-relaxed text-white/65">The marketplace to rent construction, photography, vehicle, agriculture, electronics and event equipment — or earn from equipment you already own.</p>
            <div className="mt-5 space-y-2 text-sm text-white/65">
              <p className="flex items-center gap-2"><MapPin size={15} className="text-brand" /> House 42, Road 11, Banani, Dhaka 1213</p>
              <p className="flex items-center gap-2"><Phone size={15} className="text-brand" /> +880 1700-000000</p>
              <p className="flex items-center gap-2"><Mail size={15} className="text-brand" /> hello@rentequip.example</p>
            </div>
            <div className="mt-5 flex items-center gap-3">
              <a href="https://x.com" target="_blank" rel="noreferrer" aria-label="RentEquip on X" className="grid size-9 place-items-center rounded-full border border-white/20 text-white/80 transition-colors hover:border-brand hover:text-brand">
                <svg viewBox="0 0 24 24" className="size-4 fill-current" aria-hidden="true"><path d="M18.244 2.25h3.308l-7.227 8.26 8.502 11.24H16.17l-5.214-6.817L4.99 21.75H1.68l7.73-8.835L1.254 2.25H8.08l4.713 6.231zm-1.161 17.52h1.833L7.084 4.126H5.117z" /></svg>
              </a>
            </div>
          </div>
          {COLUMNS.map(col => (
            <div key={col.title} className="lg:col-span-2">
              <h3 className="font-display text-sm font-bold text-white">{col.title}</h3>
              <ul className="mt-4 space-y-2.5">
                {col.links.map(l => <li key={l.label}><Link href={l.href} className="text-sm text-white/60 transition-colors hover:text-brand">{l.label}</Link></li>)}
              </ul>
            </div>
          ))}
          <div className="lg:col-span-1" />
        </div>
        <div className="mt-12 flex flex-col items-center justify-between gap-3 border-t border-white/10 pt-6 text-xs text-white/45 sm:flex-row">
          <p>© {YEAR} RentEquip. All rights reserved.</p>
          <p>Secure payments via Stripe · Verified listings · Live availability</p>
        </div>
      </div>
    </footer>
  );
}
