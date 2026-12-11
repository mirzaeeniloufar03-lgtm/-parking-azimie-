"use client";

import { useState } from "react";
import { Shield, Siren, Loader2, ShieldCheck, AlertTriangle } from "lucide-react";
import { siteConfig } from "@/lib/site";

type Flagged = {
  position: number;
  floor: number;
  space: number;
  licensePlate: string;
  entryHour: number;
  hoursParked: number;
};

export default function PolicePage() {
  const [hour, setHour] = useState("");
  const [loading, setLoading] = useState(false);
  const [flagged, setFlagged] = useState<Flagged[] | null>(null);
  const [queriedHour, setQueriedHour] = useState<number | null>(null);
  const [error, setError] = useState<string | null>(null);

  async function submit(e: React.FormEvent) {
    e.preventDefault();
    setError(null);
    setLoading(true);
    try {
      const res = await fetch(`/api/police?hour=${encodeURIComponent(hour)}`, {
        cache: "no-store",
      });
      const data = await res.json();
      if (!res.ok) {
        setError(data.error || "Failed to run the police check");
        setFlagged(null);
      } else {
        setFlagged(data.flagged ?? []);
        setQueriedHour(Number(hour));
      }
    } catch {
      setError("Network error — please try again.");
      setFlagged(null);
    } finally {
      setLoading(false);
    }
  }

  return (
    <div className="mx-auto max-w-5xl px-4 py-8 sm:px-6 sm:py-10 lg:px-8">
      <header>
        <h1 className="flex items-center gap-2 text-2xl font-bold tracking-tight text-[var(--color-ink)] sm:text-3xl">
          <Shield className="h-7 w-7 text-[var(--color-brand)]" />
          Police Watchlist
        </h1>
        <p className="mt-1 text-sm text-[var(--color-ink-soft)]">
          Enter the current hour to flag any car parked beyond the{" "}
          <span className="font-semibold text-[var(--color-ink)]">
            {siteConfig.policeThresholdHours}-hour
          </span>{" "}
          threshold — exactly like the original{" "}
          <code className="rounded bg-[var(--color-canvas)] px-1.5 py-0.5 text-xs">
            report police
          </code>{" "}
          command.
        </p>
      </header>

      <form
        onSubmit={submit}
        className="mt-6 rounded-2xl border border-[var(--color-line)] bg-white p-6 shadow-sm"
      >
        <label className="block">
          <span className="mb-1.5 block text-sm font-medium text-[var(--color-ink)]">
            Current Hour (h_now, 0-23)
          </span>
          <div className="flex flex-col gap-3 sm:flex-row">
            <input
              type="number"
              min={0}
              max={23}
              value={hour}
              onChange={(e) => setHour(e.target.value)}
              placeholder="e.g. 20"
              required
              className="w-full rounded-lg border border-[var(--color-line)] bg-white px-3 py-2.5 text-sm text-[var(--color-ink)] shadow-sm transition-colors placeholder:text-[var(--color-muted-ink)] focus:border-[var(--color-brand)] focus:outline-none focus:ring-2 focus:ring-[var(--color-brand)]/20"
            />
            <button
              type="submit"
              disabled={loading}
              className="inline-flex items-center justify-center gap-2 rounded-xl bg-[var(--color-brand)] px-5 py-3 text-sm font-semibold text-white shadow-sm transition-all hover:bg-[var(--color-brand-dark)] hover:shadow-md disabled:opacity-60"
            >
              {loading ? <Loader2 className="h-4 w-4 animate-spin" /> : <Siren className="h-4 w-4" />}
              Run Check
            </button>
          </div>
        </label>
        {error && (
          <p className="mt-3 flex items-center gap-2 rounded-lg bg-red-50 px-3 py-2 text-sm text-red-700">
            <AlertTriangle className="h-4 w-4" />
            {error}
          </p>
        )}
      </form>

      {/* Results */}
      {flagged !== null && (
        <section className="mt-6">
          <div className="flex items-center justify-between">
            <h2 className="text-lg font-semibold text-[var(--color-ink)]">
              {flagged.length > 0
                ? "Cars to call police about"
                : "All clear"}
            </h2>
            {queriedHour !== null && (
              <span className="text-sm text-[var(--color-muted-ink)]">
                Checked at h_now = {queriedHour}
              </span>
            )}
          </div>

          {flagged.length === 0 ? (
            <div className="mt-4 flex items-center gap-3 rounded-2xl border border-emerald-200 bg-emerald-50 p-6">
              <span className="flex h-11 w-11 items-center justify-center rounded-xl bg-emerald-100 text-emerald-600">
                <ShieldCheck className="h-6 w-6" />
              </span>
              <div>
                <p className="font-semibold text-emerald-800">
                  No cars exceed the {siteConfig.policeThresholdHours}-hour
                  threshold.
                </p>
                <p className="mt-0.5 text-sm text-emerald-700">
                  Every occupied vehicle is within the allowed parking
                  duration.
                </p>
              </div>
            </div>
          ) : (
            <div className="scroll-thin mt-4 max-h-[32rem] overflow-y-auto rounded-2xl border border-red-200">
              <ul className="divide-y divide-red-100">
                {flagged.map((f) => (
                  <li
                    key={f.position}
                    className="flex flex-col gap-3 bg-red-50 p-4 sm:flex-row sm:items-center sm:justify-between"
                  >
                    <div className="flex items-center gap-3">
                      <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-red-600 text-white">
                        <Siren className="h-5 w-5" />
                      </span>
                      <div>
                        <p className="font-semibold text-red-800">
                          Call police: {f.licensePlate}
                        </p>
                        <p className="text-sm text-red-700">
                          Floor {f.floor} · Space {f.space} · entered at hour{" "}
                          {f.entryHour} · parked {f.hoursParked}h so far
                        </p>
                      </div>
                    </div>
                    <span className="inline-flex shrink-0 items-center gap-1.5 self-start rounded-full bg-red-600 px-3 py-1 text-xs font-semibold text-white sm:self-auto">
                      <AlertTriangle className="h-3.5 w-3.5" />
                      Over {siteConfig.policeThresholdHours}h
                    </span>
                  </li>
                ))}
              </ul>
            </div>
          )}
        </section>
      )}
    </div>
  );
}
