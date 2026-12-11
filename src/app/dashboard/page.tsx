"use client";

import { useCallback, useEffect, useMemo, useState } from "react";
import { RefreshCw, LayoutDashboard, SquareParking, Car, Info } from "lucide-react";
import { siteConfig } from "@/lib/site";
import { formatRial } from "@/lib/format";

type Spot = {
  position: number;
  floor: number;
  space: number;
  occupied: boolean;
  licensePlate: string | null;
  entryHour: number | null;
};

export default function DashboardPage() {
  const [spots, setSpots] = useState<Spot[]>([]);
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);
  const [updatedAt, setUpdatedAt] = useState<Date | null>(null);
  const [selected, setSelected] = useState<Spot | null>(null);

  const fetchSpots = useCallback(async (soft = false) => {
    if (soft) setRefreshing(true);
    try {
      const res = await fetch("/api/spots", { cache: "no-store" });
      const data = await res.json();
      setSpots(data.spots ?? []);
      setUpdatedAt(new Date());
    } catch {
      // ignore network blips; keep last data
    } finally {
      setLoading(false);
      setRefreshing(false);
    }
  }, []);

  useEffect(() => {
    fetchSpots();
    const id = setInterval(() => fetchSpots(true), 10000);
    return () => clearInterval(id);
  }, [fetchSpots]);

  const { free, occupied, total } = useMemo(() => {
    const occ = spots.filter((s) => s.occupied).length;
    return { free: spots.length - occ, occupied: occ, total: spots.length };
  }, [spots]);

  return (
    <div className="mx-auto max-w-7xl px-4 py-8 sm:px-6 sm:py-10 lg:px-8">
      <header className="flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between">
        <div>
          <h1 className="flex items-center gap-2 text-2xl font-bold tracking-tight text-[var(--color-ink)] sm:text-3xl">
            <LayoutDashboard className="h-7 w-7 text-[var(--color-brand)]" />
            Parking Dashboard
          </h1>
          <p className="mt-1 text-sm text-[var(--color-ink-soft)]">
            Live view of all {siteConfig.totalSpots} spots across{" "}
            {siteConfig.floorsCount} floors. Auto-refreshes every 10 seconds.
          </p>
        </div>
        <button
          onClick={() => fetchSpots(true)}
          disabled={refreshing}
          className="inline-flex items-center gap-2 self-start rounded-xl border border-[var(--color-line)] bg-white px-4 py-2.5 text-sm font-semibold text-[var(--color-ink)] shadow-sm transition-all hover:border-[var(--color-brand)] hover:text-[var(--color-brand)] disabled:opacity-60"
        >
          <RefreshCw className={`h-4 w-4 ${refreshing ? "animate-spin" : ""}`} />
          Refresh
        </button>
      </header>

      {/* Stat cards */}
      <section className="mt-6 grid grid-cols-3 gap-3 sm:gap-4">
        <StatCard
          label="Free Spaces"
          value={loading ? "—" : String(free)}
          icon={SquareParking}
          tone="success"
        />
        <StatCard
          label="Occupied"
          value={loading ? "—" : String(occupied)}
          icon={Car}
          tone="brand"
        />
        <StatCard
          label="Total Spots"
          value={loading ? "—" : String(total || siteConfig.totalSpots)}
          icon={LayoutDashboard}
          tone="neutral"
        />
      </section>

      {updatedAt && (
        <p className="mt-3 text-xs text-[var(--color-muted-ink)]">
          Last updated {updatedAt.toLocaleTimeString("en-US")} · Rate{" "}
          {formatRial(siteConfig.ratePerHour)}/hr
        </p>
      )}

      {/* Grid */}
      <section className="mt-6 rounded-2xl border border-[var(--color-line)] bg-white p-4 shadow-sm sm:p-6">
        <div className="mb-3 flex items-center justify-between">
          <h2 className="text-sm font-semibold text-[var(--color-ink)]">
            10 floors × 10 spaces
          </h2>
          <div className="flex items-center gap-4 text-xs">
            <span className="inline-flex items-center gap-1.5 text-[var(--color-ink-soft)]">
              <span className="h-3 w-3 rounded bg-emerald-400" /> Free
            </span>
            <span className="inline-flex items-center gap-1.5 text-[var(--color-ink-soft)]">
              <span className="h-3 w-3 rounded bg-[var(--color-brand)]" /> Occupied
            </span>
          </div>
        </div>

        {loading ? (
          <div className="grid grid-cols-10 gap-1.5 sm:gap-2">
            {Array.from({ length: 100 }).map((_, i) => (
              <div
                key={i}
                className="aspect-square animate-pulse rounded-md bg-[var(--color-canvas)]"
              />
            ))}
          </div>
        ) : (
          <div className="grid grid-cols-10 gap-1.5 sm:gap-2">
            {spots.map((s) => {
              const isSel = selected?.position === s.position;
              return (
                <button
                  key={s.position}
                  onClick={() => s.occupied && setSelected(s)}
                  title={
                    s.occupied
                      ? `Floor ${s.floor} · Space ${s.space}\n${s.licensePlate}\nEntered at hour ${s.entryHour}`
                      : `Floor ${s.floor} · Space ${s.space}\n(Free)`
                  }
                  className={`group relative flex aspect-square flex-col items-center justify-center rounded-md border text-[10px] font-medium transition-all sm:rounded-lg sm:text-xs ${
                    s.occupied
                      ? "border-[var(--color-brand)] bg-[var(--color-brand)] text-white hover:ring-2 hover:ring-[var(--color-brand)]/40"
                      : "border-emerald-200 bg-emerald-50 text-emerald-700 hover:border-emerald-400 hover:bg-emerald-100"
                  } ${isSel ? "ring-2 ring-offset-1 ring-[var(--color-brand)]" : ""}`}
                >
                  <span className="leading-none">{s.floor}.{s.space}</span>
                  {s.occupied && (
                    <span className="mt-0.5 hidden truncate px-0.5 text-[9px] font-semibold leading-none opacity-90 sm:block">
                      {s.licensePlate}
                    </span>
                  )}
                </button>
              );
            })}
          </div>
        )}
      </section>

      {/* Selected spot detail */}
      {selected && (
        <section className="mt-4 flex items-start justify-between gap-4 rounded-2xl border border-[var(--color-brand)] bg-[var(--color-brand-light)] p-5">
          <div className="flex items-start gap-3">
            <span className="flex h-10 w-10 items-center justify-center rounded-xl bg-[var(--color-brand)] text-white">
              <Info className="h-5 w-5" />
            </span>
            <div>
              <p className="text-sm font-semibold text-[var(--color-brand-dark)]">
                Floor {selected.floor} · Space {selected.space}
              </p>
              <p className="mt-1 text-sm text-[var(--color-ink)]">
                License plate:{" "}
                <span className="font-semibold">{selected.licensePlate}</span>
              </p>
              <p className="text-sm text-[var(--color-ink-soft)]">
                Entered at hour {selected.entryHour} · Position index{" "}
                {selected.position}
              </p>
            </div>
          </div>
          <button
            onClick={() => setSelected(null)}
            className="rounded-lg px-3 py-1.5 text-sm font-medium text-[var(--color-brand-dark)] hover:bg-white/60"
          >
            Close
          </button>
        </section>
      )}
    </div>
  );
}

function StatCard({
  label,
  value,
  icon: Icon,
  tone,
}: {
  label: string;
  value: string;
  icon: React.ComponentType<{ className?: string }>;
  tone: "success" | "brand" | "neutral";
}) {
  const styles =
    tone === "success"
      ? "bg-emerald-50 text-emerald-600 border-emerald-200"
      : tone === "brand"
      ? "bg-[var(--color-brand-light)] text-[var(--color-brand)] border-[var(--color-brand)]/20"
      : "bg-[var(--color-canvas)] text-[var(--color-ink-soft)] border-[var(--color-line)]";
  return (
    <div className="rounded-2xl border border-[var(--color-line)] bg-white p-4 shadow-sm sm:p-5">
      <div className="flex items-center justify-between">
        <span
          className={`flex h-9 w-9 items-center justify-center rounded-lg border ${styles}`}
        >
          <Icon className="h-4 w-4" />
        </span>
      </div>
      <p className="mt-3 text-2xl font-bold tracking-tight text-[var(--color-ink)] sm:text-3xl">
        {value}
      </p>
      <p className="mt-0.5 text-xs text-[var(--color-muted-ink)] sm:text-sm">
        {label}
      </p>
    </div>
  );
}
