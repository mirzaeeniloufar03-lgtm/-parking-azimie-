import { siteConfig } from "./site";

/**
 * Position math — mirrors the Python script:
 *   floor = i // 10 + 1   (1..10)
 *   space = i % 10 + 1    (1..10)
 * where i is the 0-based parking index (0..99).
 */
export function floorOf(position: number): number {
  return Math.floor(position / siteConfig.spacesPerFloor) + 1;
}

export function spaceOf(position: number): number {
  return (position % siteConfig.spacesPerFloor) + 1;
}

/** "20,000 Rial" — thousands-separated with the currency word. */
export function formatRial(amount: number): string {
  return `${new Intl.NumberFormat("en-US").format(amount)} ${siteConfig.rateCurrency}`;
}

/** Compact number with thousands separators (no currency). */
export function formatNumber(n: number): string {
  return new Intl.NumberFormat("en-US").format(n);
}

/** "Floor 3 · Space 7" */
export function formatSpotLabel(position: number): string {
  return `Floor ${floorOf(position)} · Space ${spaceOf(position)}`;
}

/** "3.7" style short label for a grid cell. */
export function spotShortLabel(position: number): string {
  return `${floorOf(position)}.${spaceOf(position)}`;
}

/** Human-readable timestamp for the transactions table. */
export function formatTimestamp(iso: string | Date): string {
  const d = typeof iso === "string" ? new Date(iso) : iso;
  return d.toLocaleString("en-US", {
    year: "numeric",
    month: "short",
    day: "2-digit",
    hour: "2-digit",
    minute: "2-digit",
  });
}
