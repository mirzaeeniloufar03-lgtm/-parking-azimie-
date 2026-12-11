import Link from "next/link";
import {
  Car,
  LayoutDashboard,
  ListPlus,
  FileText,
  Shield,
  Mail,
  ArrowRight,
  Building2,
  Timer,
  Banknote,
  SquareParking,
} from "lucide-react";
import { siteConfig } from "@/lib/site";
import { formatRial } from "@/lib/format";

const features = [
  {
    href: "/dashboard",
    title: "Live Dashboard",
    desc: "A 10×10 grid of every spot — see free vs. occupied spaces, license plates and entry hours at a glance.",
    icon: LayoutDashboard,
  },
  {
    href: "/vehicles",
    title: "Vehicle Entry & Exit",
    desc: "Park a car into the first free spot, then bill it on the way out. Duration and fee computed automatically.",
    icon: ListPlus,
  },
  {
    href: "/report",
    title: "Final Bill Report",
    desc: "Total cars served, total billed hours and total revenue — the final tally the Python script prints at the end.",
    icon: FileText,
  },
  {
    href: "/police",
    title: "Police Watchlist",
    desc: "Enter the current hour to flag any car parked beyond the 12-hour threshold, exactly like the original report.",
    icon: Shield,
  },
];

const stats = [
  { label: "Total Spots", value: String(siteConfig.totalSpots), icon: SquareParking },
  { label: "Hourly Rate", value: formatRial(siteConfig.ratePerHour).replace(" Rial", ""), sub: "per hour", icon: Banknote },
  { label: "Police Threshold", value: `${siteConfig.policeThresholdHours}h`, sub: "max parked", icon: Timer },
  { label: "Floors", value: String(siteConfig.floorsCount), sub: `${siteConfig.spacesPerFloor} spaces each`, icon: Building2 },
];

export default function HomePage() {
  return (
    <div className="mx-auto max-w-7xl px-4 py-12 sm:px-6 sm:py-16 lg:px-8">
      {/* Hero */}
      <section className="relative overflow-hidden rounded-3xl bg-gradient-to-br from-[var(--color-brand)] to-[var(--color-brand-dark)] px-6 py-16 text-white shadow-xl sm:px-12 sm:py-20">
        <div className="relative z-10 max-w-3xl">
          <span className="inline-flex items-center gap-2 rounded-full bg-white/15 px-3 py-1 text-sm font-medium backdrop-blur">
            <Car className="h-4 w-4" />
            Parking Management System
          </span>
          <h1 className="mt-5 text-4xl font-bold tracking-tight sm:text-5xl lg:text-6xl">
            {siteConfig.name}
          </h1>
          <p className="mt-5 max-w-xl text-lg text-white/85">
            {siteConfig.tagline} A faithful web port of the original Python
            script — bill cars on entry, free spots on exit, flag overstays,
            and tally the final revenue in Rial.
          </p>
          <div className="mt-8 flex flex-col gap-3 sm:flex-row">
            <Link
              href="/dashboard"
              className="inline-flex items-center justify-center gap-2 rounded-xl bg-white px-6 py-3 text-sm font-semibold text-[var(--color-brand)] shadow-sm transition-all hover:bg-white/90 hover:shadow-md"
            >
              <LayoutDashboard className="h-4 w-4" />
              Open Dashboard
            </Link>
            <Link
              href="/vehicles"
              className="inline-flex items-center justify-center gap-2 rounded-xl bg-white/15 px-6 py-3 text-sm font-semibold text-white backdrop-blur transition-all hover:bg-white/25"
            >
              <ListPlus className="h-4 w-4" />
              New Entry
            </Link>
          </div>
        </div>
        <Car className="pointer-events-none absolute -right-6 -top-6 h-48 w-48 text-white/10 sm:right-10 sm:top-10 sm:h-64 sm:w-64" />
      </section>

      {/* Stat cards */}
      <section className="mt-10 grid grid-cols-2 gap-4 sm:gap-6 lg:grid-cols-4">
        {stats.map((s) => {
          const Icon = s.icon;
          return (
            <div
              key={s.label}
              className="rounded-2xl border border-[var(--color-line)] bg-white p-5 shadow-sm transition-shadow hover:shadow-md"
            >
              <div className="flex items-center justify-between">
                <span className="flex h-10 w-10 items-center justify-center rounded-xl bg-[var(--color-brand-light)] text-[var(--color-brand)]">
                  <Icon className="h-5 w-5" />
                </span>
                {s.sub && (
                  <span className="text-xs font-medium text-[var(--color-muted-ink)]">
                    {s.sub}
                  </span>
                )}
              </div>
              <p className="mt-4 text-3xl font-bold tracking-tight text-[var(--color-ink)]">
                {s.value}
              </p>
              <p className="mt-1 text-sm text-[var(--color-muted-ink)]">
                {s.label}
              </p>
            </div>
          );
        })}
      </section>

      {/* Feature cards */}
      <section className="mt-12">
        <h2 className="text-2xl font-bold tracking-tight text-[var(--color-ink)]">
          Everything the script does, in your browser
        </h2>
        <p className="mt-2 text-[var(--color-ink-soft)]">
          Each section maps directly to a command from the original parking
          program.
        </p>
        <div className="mt-6 grid gap-5 sm:grid-cols-2 lg:grid-cols-4">
          {features.map((f) => {
            const Icon = f.icon;
            return (
              <Link
                key={f.href}
                href={f.href}
                className="group flex flex-col rounded-2xl border border-[var(--color-line)] bg-white p-6 shadow-sm transition-all hover:-translate-y-0.5 hover:border-[var(--color-brand)] hover:shadow-md"
              >
                <span className="flex h-11 w-11 items-center justify-center rounded-xl bg-[var(--color-brand-light)] text-[var(--color-brand)] transition-colors group-hover:bg-[var(--color-brand)] group-hover:text-white">
                  <Icon className="h-5 w-5" />
                </span>
                <h3 className="mt-4 text-lg font-semibold text-[var(--color-ink)]">
                  {f.title}
                </h3>
                <p className="mt-2 flex-1 text-sm text-[var(--color-ink-soft)]">
                  {f.desc}
                </p>
                <span className="mt-4 inline-flex items-center gap-1 text-sm font-medium text-[var(--color-brand)]">
                  Open
                  <ArrowRight className="h-4 w-4 transition-transform group-hover:translate-x-0.5" />
                </span>
              </Link>
            );
          })}
        </div>
      </section>

      {/* About the Developer */}
      <section className="mt-12 rounded-2xl border border-[var(--color-line)] bg-white p-6 shadow-sm sm:p-8">
        <div className="flex flex-col items-start gap-6 sm:flex-row sm:items-center sm:justify-between">
          <div className="flex items-start gap-4">
            <span className="flex h-12 w-12 shrink-0 items-center justify-center rounded-2xl bg-[var(--color-brand)] text-white">
              <Car className="h-6 w-6" />
            </span>
            <div>
              <h2 className="text-xl font-bold tracking-tight text-[var(--color-ink)]">
                About the Developer
              </h2>
              <p className="mt-1 text-sm text-[var(--color-ink-soft)]">
                This web application was built by{" "}
                <span className="font-semibold text-[var(--color-ink)]">
                  {siteConfig.developerName}
                </span>{" "}
                as a Next.js port of an original Python parking script. For
                support, feature requests or bug reports, reach out by email.
              </p>
            </div>
          </div>
          <a
            href={`mailto:${siteConfig.developerEmail}`}
            className="inline-flex items-center gap-2 rounded-xl bg-[var(--color-brand)] px-5 py-3 text-sm font-semibold text-white shadow-sm transition-all hover:bg-[var(--color-brand-dark)] hover:shadow-md"
          >
            <Mail className="h-4 w-4" />
            {siteConfig.developerEmail}
          </a>
        </div>
      </section>
    </div>
  );
}
