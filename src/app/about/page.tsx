import Reveal from "@/components/ui/reveal";
import SectionHeading from "@/components/ui/section-heading";
export default function AboutPage() {
  return (
    <section className="mx-auto max-w-4xl px-4 pt-36 pb-20 sm:px-6 lg:pt-44">
      <SectionHeading eyebrow="About RentEquip" title="Equipment access, without the ownership cost" />
      <Reveal><p className="mt-8 leading-relaxed text-muted-foreground">RentEquip connects verified equipment owners with customers who need professional gear for a day, a week or a month. Construction firms, photographers, farms, event producers and drivers all share one marketplace with live, per-date availability.</p></Reveal>
      <Reveal><p className="mt-4 leading-relaxed text-muted-foreground">Every listing is reviewed by an administrator before it becomes public. Bookings reserve real inventory atomically, payments confirm only through verified Stripe webhooks, and role-based dashboards keep customer, owner and admin data strictly separate.</p></Reveal>
      <div className="mt-10 grid gap-6 sm:grid-cols-3">
        {[["For Customers", "Rent exactly the units you need, exactly when you need them."], ["For Owners", "Turn idle equipment into income with transparent earnings."], ["For Teams", "One marketplace for construction, media, agriculture and events."]].map(([t, d]) => (
          <div key={t} className="rounded-2xl border border-border bg-card p-5 shadow-soft dark:border-white/10"><h3 className="font-display font-bold text-forest dark:text-white">{t}</h3><p className="mt-2 text-sm text-muted-foreground">{d}</p></div>
        ))}
      </div>
    </section>
  );
}
