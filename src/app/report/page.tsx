"use client";

import { useCallback, useEffect, useState } from "react";
import { FileText, Car, Timer, Banknote, RefreshCw, Loader2 } from "lucide-react";
import { siteConfig } from "@/lib/site";
import { formatRial, formatTimestamp, floorOf, spaceOf } from "@/lib/format";

type Tx = {
  id: number;
  licensePlate: string;
  position: number;
  entryHour: number;
  exitHour: number;
  durationHours: number;
  fee: number;
  createdAt: string;
};

type Report = {
  totalCars: number;
  totalHours: number;
  totalRevenue: number;
  occupiedCount: number;
  transactions: Tx[];
};

export default function ReportPage() {
  const [report, setReport] = useState<Report | null>(null);
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);

  const load = useCallback(async (soft = false) => {
    if (soft) setRefreshing(true);
    try {
      const res = await fetch("/api/report", { cache: "no-store" });
      const data = await res.json();
      setReport(data);
    } catch {
      // keep last
    } finally {
      setLoading(false);
      setRefreshing(false);
    }
  }, []);

  useEffect(() => {
    load();
    const id = setInterval(() => load(true), 120000);
    return () => clearInterval(id);
  }, [load]);

  return (
    <div className="mx-auto max-w-7xl px-4 py-8 sm:px-6 sm:py-10 lg:px-8">
      <header className="flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between">
        <div>
          <h1 className="flex items-center gap-2 text-2xl font-bold tracking-tight text-[var(--color-ink)] sm:text-3xl">
            <FileText className="h-7 w-7 text-[var(--color-brand)]" />
            Final Bill Report
          </h1>
          <p className="mt-1 text-sm text-[var(--color-ink-soft)]">
            The end-of-day tally — mirrors the Python script&apos;s final bill:
            cars count, total hours, total price.
          </p>
        </div>
        <button
          onClick={() => load(true)}
          disabled={refreshing}
          className="inline-flex items-center gap-2 self-start rounded-xl border border-[var(--color-line)] bg-white px-4 py-2.5 text-sm font-semibold text-[var(--color-ink)] shadow-sm transition-all hover:border-[var(--color-brand)] hover:text-[var(--color-brand)] disabled:opacity-60"
        >
          {refreshing ? <Loader2 className="h-4 w-4 animate-spin" /> : <RefreshCw className="h-4 w-4" />}
          Refresh
        </button>
      </header>

      {/* Big stat cards */}
      <section className="mt-6 grid gap-4 sm:grid-cols-3">
        <BigStat
          label="Total Cars"
          value={loading ? "—" : String(report?.totalCars ?? 0)}
          sub="cars billed"
          icon={Car}
          tone="brand"
        />
        <BigStat
          label="Total Hours"
          value={loading ? "—" : String(report?.totalHours ?? 0)}
          sub="billed hours"
          icon={Timer}
          tone="neutral"
        />
        <BigStat
          label="Total Revenue"
          value={loading ? "—" : (report?.totalRevenue ?? 0).toLocaleString("en-US")}
          sub="Rial"
          icon={Banknote}
          tone="success"
        />
      </section>

      {report && (
        <p className="mt-3 text-xs text-[var(--color-muted-ink)]">
          {report.occupiedCount} spot(s) currently occupied · Rate{" "}
          {formatRial(siteConfig.ratePerHour)}/hr · Police threshold{" "}
          {siteConfig.policeThresholdHours}h
        </p>
      )}

      {/* Full transactions table */}
      <section className="mt-6 rounded-2xl border border-[var(--color-line)] bg-white p-6 shadow-sm">
        <h2 className="text-lg font-semibold text-[var(--color-ink)]">
          All Transactions
        </h2>
        <p className="mt-1 text-sm text-[var(--color-ink-soft)]">
          Complete ledger of every billed exit, newest first.
        </p>

        <div className="scroll-thin mt-4 max-h-[28rem] overflow-y-auto rounded-lg border border-[var(--color-line)]">
          <table className="w-full text-left text-sm">
            <thead className="sticky top-0 bg-[var(--color-canvas)] text-xs uppercase tracking-wide text-[var(--color-muted-ink)]">
              <tr>
                <th className="px-4 py-3 font-semibold">#</th>
                <th className="px-4 py-3 font-semibold">License Plate</th>
                <th className="px-4 py-3 font-semibold">Spot</th>
                <th className="px-4 py-3 text-center font-semibold">Entry</th>
                <th className="px-4 py-3 text-center font-semibold">Exit</th>
                <th className="px-4 py-3 text-center font-semibold">Hours</th>
                <th className="px-4 py-3 text-right font-semibold">Fee</th>
                <th className="px-4 py-3 text-right font-semibold">Time</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-[var(--color-line)]">
              {loading ? (
                <tr>
                  <td colSpan={8} className="px-4 py-10 text-center text-[var(--color-muted-ink)]">
                    Loading…
                  </td>
                </tr>
              ) : !report || report.transactions.length === 0 ? (
                <tr>
                  <td colSpan={8} className="px-4 py-10 text-center text-[var(--color-muted-ink)]">
                    No transactions yet. Bill a car on the Vehicles page to
                    populate this report.
                  </td>
                </tr>
              ) : (
                report.transactions.map((t, idx) => (
                  <tr key={t.id} className="hover:bg-[var(--color-canvas)]">
                    <td className="px-4 py-3 text-[var(--color-muted-ink)]">
                      {idx + 1}
                    </td>
                    <td className="px-4 py-3 font-medium text-[var(--color-ink)]">
                      {t.licensePlate}
                    </td>
                    <td className="px-4 py-3 text-[var(--color-ink-soft)]">
                      F{floorOf(t.position)}.{spaceOf(t.position)}
                    </td>
                    <td className="px-4 py-3 text-center text-[var(--color-ink-soft)]">
                      {t.entryHour}
                    </td>
                    <td className="px-4 py-3 text-center text-[var(--color-ink-soft)]">
                      {t.exitHour}
                    </td>
                    <td className="px-4 py-3 text-center text-[var(--color-ink-soft)]">
                      {t.durationHours}
                    </td>
                    <td className="px-4 py-3 text-right font-medium text-[var(--color-ink)]">
                      {t.fee.toLocaleString("en-US")} Rial
                    </td>
                    <td className="px-4 py-3 text-right text-xs text-[var(--color-muted-ink)]">
                      {formatTimestamp(t.createdAt)}
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>
      </section>
    </div>
  );
}

function BigStat({
  label,
  value,
  sub,
  icon: Icon,
  tone,
}: {
  label: string;
  value: string;
  sub: string;
  icon: React.ComponentType<{ className?: string }>;
  tone: "brand" | "neutral" | "success";
}) {
  const accent =
    tone === "brand"
      ? "from-[var(--color-brand)] to-[var(--color-brand-dark)] text-white"
      : tone === "success"
      ? "from-emerald-500 to-emerald-600 text-white"
      : "from-slate-700 to-slate-800 text-white";
  return (
    <div className="overflow-hidden rounded-2xl border border-[var(--color-line)] bg-white shadow-sm">
      <div className={`flex items-center gap-3 bg-gradient-to-br ${accent} px-6 py-4`}>
        <span className="flex h-10 w-10 items-center justify-center rounded-xl bg-white/20">
          <Icon className="h-5 w-5" />
        </span>
        <p className="text-sm font-medium opacity-90">{label}</p>
      </div>
      <div className="px-6 py-5">
        <p className="text-4xl font-bold tracking-tight text-[var(--color-ink)]">
          {value}
        </p>
        <p className="mt-1 text-sm text-[var(--color-muted-ink)]">{sub}</p>
      </div>
    </div>
  );
}
