"use client";

import { useCallback, useEffect, useState } from "react";
import { ListPlus, LogOut, CarFront, AlertCircle, CheckCircle2, Loader2 } from "lucide-react";
import { siteConfig } from "@/lib/site";
import { formatRial, formatTimestamp } from "@/lib/format";

type Tx = {
  id: number;
  licensePlate: string;
  entryHour: number;
  exitHour: number;
  durationHours: number;
  fee: number;
  createdAt: string;
};

export default function VehiclesPage() {
  return (
    <div className="mx-auto max-w-7xl px-4 py-8 sm:px-6 sm:py-10 lg:px-8">
      <header>
        <h1 className="flex items-center gap-2 text-2xl font-bold tracking-tight text-[var(--color-ink)] sm:text-3xl">
          <ListPlus className="h-7 w-7 text-[var(--color-brand)]" />
          Vehicles
        </h1>
        <p className="mt-1 text-sm text-[var(--color-ink-soft)]">
          Park a car into the first free spot, then bill it on exit. Rate is{" "}
          <span className="font-semibold text-[var(--color-ink)]">
            {formatRial(siteConfig.ratePerHour)}
          </span>{" "}
          per hour.
        </p>
      </header>

      <div className="mt-6 grid gap-6 lg:grid-cols-2">
        <EntryCard />
        <ExitCard />
      </div>

      <RecentTransactions />
    </div>
  );
}

/* ----------------------------- Entry card ----------------------------- */

function EntryCard() {
  const [plate, setPlate] = useState("");
  const [hour, setHour] = useState("");
  const [loading, setLoading] = useState(false);
  const [result, setResult] = useState<null | {
    licensePlate: string;
    entryHour: number;
    floor: number;
    space: number;
  }>(null);
  const [error, setError] = useState<string | null>(null);

  async function submit(e: React.FormEvent) {
    e.preventDefault();
    setError(null);
    setResult(null);
    setLoading(true);
    try {
      const res = await fetch("/api/enter", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ licensePlate: plate, entryHour: Number(hour) }),
      });
      const data = await res.json();
      if (!res.ok) {
        setError(data.error || "Failed to park the car");
      } else {
        setResult({
          licensePlate: data.licensePlate,
          entryHour: data.entryHour,
          floor: data.floor,
          space: data.space,
        });
        setPlate("");
        setHour("");
      }
    } catch {
      setError("Network error — please try again.");
    } finally {
      setLoading(false);
    }
  }

  return (
    <form
      onSubmit={submit}
      className="rounded-2xl border border-[var(--color-line)] bg-white p-6 shadow-sm"
    >
      <div className="flex items-center gap-2">
        <span className="flex h-9 w-9 items-center justify-center rounded-xl bg-[var(--color-brand-light)] text-[var(--color-brand)]">
          <CarFront className="h-5 w-5" />
        </span>
        <h2 className="text-lg font-semibold text-[var(--color-ink)]">
          Vehicle Entry
        </h2>
      </div>
      <p className="mt-1 text-sm text-[var(--color-ink-soft)]">
        The car is assigned to the first free spot (lowest position).
      </p>

      <div className="mt-5 space-y-4">
        <Field label="License Plate">
          <input
            type="text"
            value={plate}
            onChange={(e) => setPlate(e.target.value)}
            placeholder="e.g. ABC123"
            required
            className="w-full rounded-lg border border-[var(--color-line)] bg-white px-3 py-2.5 text-sm text-[var(--color-ink)] shadow-sm transition-colors placeholder:text-[var(--color-muted-ink)] focus:border-[var(--color-brand)] focus:outline-none focus:ring-2 focus:ring-[var(--color-brand)]/20"
          />
        </Field>
        <Field label="Hour of day (0-23)">
          <input
            type="number"
            min={0}
            max={23}
            value={hour}
            onChange={(e) => setHour(e.target.value)}
            placeholder="e.g. 8"
            required
            className="w-full rounded-lg border border-[var(--color-line)] bg-white px-3 py-2.5 text-sm text-[var(--color-ink)] shadow-sm transition-colors placeholder:text-[var(--color-muted-ink)] focus:border-[var(--color-brand)] focus:outline-none focus:ring-2 focus:ring-[var(--color-brand)]/20"
          />
        </Field>
      </div>

      <button
        type="submit"
        disabled={loading}
        className="mt-5 inline-flex w-full items-center justify-center gap-2 rounded-xl bg-[var(--color-brand)] px-5 py-3 text-sm font-semibold text-white shadow-sm transition-all hover:bg-[var(--color-brand-dark)] hover:shadow-md disabled:opacity-60"
      >
        {loading ? <Loader2 className="h-4 w-4 animate-spin" /> : <CarFront className="h-4 w-4" />}
        Park Vehicle
      </button>

      {result && (
        <ResultBox tone="success">
          <p className="font-mono text-sm">
            License_plate_car --&gt; {result.licensePlate} &nbsp; h_inter --&gt;{" "}
            {result.entryHour} &nbsp; floor --&gt; {result.floor} &nbsp; space
            --&gt; {result.space}
          </p>
          <p className="mt-2 text-sm text-[var(--color-success-ink)]">
            Assigned to Floor {result.floor}, Space {result.space}.
          </p>
        </ResultBox>
      )}
      {error && <ResultBox tone="error">{error}</ResultBox>}
    </form>
  );
}

/* ----------------------------- Exit card ----------------------------- */

function ExitCard() {
  const [plate, setPlate] = useState("");
  const [hour, setHour] = useState("");
  const [loading, setLoading] = useState(false);
  const [result, setResult] = useState<null | {
    licensePlate: string;
    durationHours: number;
    fee: number;
  }>(null);
  const [error, setError] = useState<string | null>(null);

  async function submit(e: React.FormEvent) {
    e.preventDefault();
    setError(null);
    setResult(null);
    setLoading(true);
    try {
      const res = await fetch("/api/exit", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ licensePlate: plate, exitHour: Number(hour) }),
      });
      const data = await res.json();
      if (!res.ok) {
        setError(data.error || "Failed to bill the car");
      } else {
        setResult({
          licensePlate: data.licensePlate,
          durationHours: data.durationHours,
          fee: data.fee,
        });
        setPlate("");
        setHour("");
      }
    } catch {
      setError("Network error — please try again.");
    } finally {
      setLoading(false);
    }
  }

  return (
    <form
      onSubmit={submit}
      className="rounded-2xl border border-[var(--color-line)] bg-white p-6 shadow-sm"
    >
      <div className="flex items-center gap-2">
        <span className="flex h-9 w-9 items-center justify-center rounded-xl bg-[var(--color-brand-light)] text-[var(--color-brand)]">
          <LogOut className="h-5 w-5" />
        </span>
        <h2 className="text-lg font-semibold text-[var(--color-ink)]">
          Vehicle Exit &amp; Billing
        </h2>
      </div>
      <p className="mt-1 text-sm text-[var(--color-ink-soft)]">
        Finds the car by plate, bills it, frees the spot, and logs the
        transaction.
      </p>

      <div className="mt-5 space-y-4">
        <Field label="License Plate">
          <input
            type="text"
            value={plate}
            onChange={(e) => setPlate(e.target.value)}
            placeholder="e.g. ABC123"
            required
            className="w-full rounded-lg border border-[var(--color-line)] bg-white px-3 py-2.5 text-sm text-[var(--color-ink)] shadow-sm transition-colors placeholder:text-[var(--color-muted-ink)] focus:border-[var(--color-brand)] focus:outline-none focus:ring-2 focus:ring-[var(--color-brand)]/20"
          />
        </Field>
        <Field label="Hour of day (0-23)">
          <input
            type="number"
            min={0}
            max={23}
            value={hour}
            onChange={(e) => setHour(e.target.value)}
            placeholder="e.g. 14"
            required
            className="w-full rounded-lg border border-[var(--color-line)] bg-white px-3 py-2.5 text-sm text-[var(--color-ink)] shadow-sm transition-colors placeholder:text-[var(--color-muted-ink)] focus:border-[var(--color-brand)] focus:outline-none focus:ring-2 focus:ring-[var(--color-brand)]/20"
          />
        </Field>
      </div>

      <button
        type="submit"
        disabled={loading}
        className="mt-5 inline-flex w-full items-center justify-center gap-2 rounded-xl bg-[var(--color-brand)] px-5 py-3 text-sm font-semibold text-white shadow-sm transition-all hover:bg-[var(--color-brand-dark)] hover:shadow-md disabled:opacity-60"
      >
        {loading ? <Loader2 className="h-4 w-4 animate-spin" /> : <LogOut className="h-4 w-4" />}
        Bill &amp; Exit
      </button>

      {result && (
        <ResultBox tone="success">
          <p className="font-mono text-sm">
            License_plate_car --&gt; {result.licensePlate} &nbsp; h_final
            --&gt; {result.durationHours} &nbsp; maney --&gt;{" "}
            {result.fee.toLocaleString("en-US")} Rial
          </p>
          <p className="mt-2 text-sm text-[var(--color-success-ink)]">
            Billed {result.durationHours} hour(s) at{" "}
            {formatRial(siteConfig.ratePerHour)}/hr. The spot has been freed.
          </p>
        </ResultBox>
      )}
      {error && <ResultBox tone="error">{error}</ResultBox>}
    </form>
  );
}

/* ------------------------- Recent transactions ------------------------- */

function RecentTransactions() {
  const [txs, setTxs] = useState<Tx[]>([]);
  const [loading, setLoading] = useState(true);

  const load = useCallback(async () => {
    try {
      const res = await fetch("/api/report", { cache: "no-store" });
      const data = await res.json();
      setTxs((data.transactions ?? []).slice(0, 10));
    } catch {
      setTxs([]);
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    load();
    const id = setInterval(load, 8000);
    return () => clearInterval(id);
  }, [load]);

  return (
    <section className="mt-8 rounded-2xl border border-[var(--color-line)] bg-white p-6 shadow-sm">
      <h2 className="text-lg font-semibold text-[var(--color-ink)]">
        Recent Transactions
      </h2>
      <p className="mt-1 text-sm text-[var(--color-ink-soft)]">
        The 10 most recent billed exits.
      </p>

      <div className="scroll-thin mt-4 max-h-96 overflow-y-auto rounded-lg border border-[var(--color-line)]">
        <table className="w-full text-left text-sm">
          <thead className="sticky top-0 bg-[var(--color-canvas)] text-xs uppercase tracking-wide text-[var(--color-muted-ink)]">
            <tr>
              <th className="px-4 py-3 font-semibold">License Plate</th>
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
                <td colSpan={6} className="px-4 py-8 text-center text-[var(--color-muted-ink)]">
                  Loading…
                </td>
              </tr>
            ) : txs.length === 0 ? (
              <tr>
                <td colSpan={6} className="px-4 py-8 text-center text-[var(--color-muted-ink)]">
                  No transactions yet. Park and bill a car to see it here.
                </td>
              </tr>
            ) : (
              txs.map((t) => (
                <tr key={t.id} className="hover:bg-[var(--color-canvas)]">
                  <td className="px-4 py-3 font-medium text-[var(--color-ink)]">
                    {t.licensePlate}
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
  );
}

/* ------------------------------- helpers ------------------------------- */

function Field({
  label,
  children,
}: {
  label: string;
  children: React.ReactNode;
}) {
  return (
    <label className="block">
      <span className="mb-1.5 block text-sm font-medium text-[var(--color-ink)]">
        {label}
      </span>
      {children}
    </label>
  );
}

function ResultBox({
  tone,
  children,
}: {
  tone: "success" | "error";
  children: React.ReactNode;
}) {
  const styles =
    tone === "success"
      ? "border-emerald-200 bg-emerald-50"
      : "border-red-200 bg-red-50";
  const Icon = tone === "success" ? CheckCircle2 : AlertCircle;
  const iconColor = tone === "success" ? "text-emerald-600" : "text-red-600";
  return (
    <div className={`mt-5 flex items-start gap-3 rounded-xl border p-4 ${styles}`}>
      <Icon className={`mt-0.5 h-5 w-5 shrink-0 ${iconColor}`} />
      <div className="text-[var(--color-ink)]">{children}</div>
    </div>
  );
}
