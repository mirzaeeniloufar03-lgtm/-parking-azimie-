import { prisma } from "./prisma";
import { siteConfig } from "./site";
import { floorOf, spaceOf } from "./format";
import type { ParkingSpot, Transaction } from "@prisma/client";

export type SpotView = {
  position: number;
  floor: number;
  space: number;
  occupied: boolean;
  licensePlate: string | null;
  entryHour: number | null;
};

export type TransactionView = Pick<
  Transaction,
  | "id"
  | "licensePlate"
  | "position"
  | "entryHour"
  | "exitHour"
  | "durationHours"
  | "fee"
  | "createdAt"
>;

/**
 * Idempotently ensure all 100 parking-spot rows (positions 0..99) exist.
 * Mirrors the Python `parking = [None]*100` initialisation. Safe to call
 * on every request.
 */
export async function ensureSpots(): Promise<void> {
  const existing = await prisma.parkingSpot.count();
  if (existing >= siteConfig.totalSpots) return;
  for (let i = 0; i < siteConfig.totalSpots; i++) {
    await prisma.parkingSpot.upsert({
      where: { position: i },
      create: { position: i },
      update: {},
    });
  }
}

function toView(s: ParkingSpot): SpotView {
  return {
    position: s.position,
    floor: floorOf(s.position),
    space: spaceOf(s.position),
    occupied: s.licensePlate !== null,
    licensePlate: s.licensePlate,
    entryHour: s.entryHour,
  };
}

/** All 100 spots as a view, ordered by position. */
export async function getAllSpots(): Promise<SpotView[]> {
  await ensureSpots();
  const rows = await prisma.parkingSpot.findMany({ orderBy: { position: "asc" } });
  return rows.map(toView);
}

/** Find the lowest-position empty spot and park the car there (Python bill #1). */
export async function parkCar(
  licensePlate: string,
  entryHour: number
): Promise<{ ok: true; spot: SpotView } | { ok: false; error: string }> {
  await ensureSpots();
  const spot = await prisma.parkingSpot.findFirst({
    where: { licensePlate: null },
    orderBy: { position: "asc" },
  });
  if (!spot) return { ok: false, error: "Parking full" };

  const updated = await prisma.parkingSpot.update({
    where: { position: spot.position },
    data: { licensePlate, entryHour },
  });
  return { ok: true, spot: toView(updated) };
}

/** Bill the car on exit (Python exit #3): compute fee, free the spot, log it. */
export async function exitCar(
  licensePlate: string,
  exitHour: number
): Promise<
  | { ok: true; transaction: TransactionView }
  | { ok: false; error: string }
> {
  const spot = await prisma.parkingSpot.findFirst({
    where: { licensePlate },
    orderBy: { position: "asc" },
  });
  if (!spot || spot.entryHour === null) {
    return { ok: false, error: "License plate not found" };
  }

  const durationHours = exitHour - spot.entryHour; // h_final = h_exit - h_inter
  const fee = durationHours * siteConfig.ratePerHour; // maney = h_final * 20000

  const tx = await prisma.$transaction(async (tx) => {
    const created = await tx.transaction.create({
      data: {
        licensePlate,
        position: spot.position,
        entryHour: spot.entryHour as number,
        exitHour,
        durationHours,
        fee,
      },
    });
    await tx.parkingSpot.update({
      where: { position: spot.position },
      data: { licensePlate: null, entryHour: null },
    });
    return created;
  });

  return { ok: true, transaction: tx };
}

/** Cars flagged for police (Python report #4): occupied & parked > 12h. */
export async function flaggedForPolice(hourNow: number) {
  await ensureSpots();
  const occupied = await prisma.parkingSpot.findMany({
    where: { licensePlate: { not: null } },
    orderBy: { position: "asc" },
  });
  return occupied
    .filter((s) => s.entryHour !== null && hourNow - s.entryHour > siteConfig.policeThresholdHours)
    .map((s) => ({
      position: s.position,
      floor: floorOf(s.position),
      space: spaceOf(s.position),
      licensePlate: s.licensePlate as string,
      entryHour: s.entryHour as number,
      hoursParked: hourNow - (s.entryHour as number),
    }));
}

/**
 * Aggregate report (Python final bill #5).
 *
 * Faithful to the Python script:
 *   - `cars`  is incremented on ENTRY (item==1), so it counts every car
 *     that ever entered — both the exited ones (transactions) and those
 *     still parked right now.
 *   - `hours` and `price` are incremented only on EXIT (item==3), so they
 *     come from the transactions table only.
 */
export async function getReport() {
  await ensureSpots();
  const agg = await prisma.transaction.aggregate({
    _count: { _all: true },
    _sum: { durationHours: true, fee: true },
  });
  const occupiedCount = await prisma.parkingSpot.count({
    where: { licensePlate: { not: null } },
  });
  const transactions = await prisma.transaction.findMany({
    orderBy: { createdAt: "desc" },
  });
  const exitedCount = agg._count._all;
  return {
    totalCars: exitedCount + occupiedCount, // Python: cars = entries, not exits
    totalHours: agg._sum.durationHours ?? 0,
    totalRevenue: agg._sum.fee ?? 0,
    occupiedCount,
    transactions,
  };
}

/** Recent transactions (newest first) for the Vehicles page table. */
export async function recentTransactions(limit = 10): Promise<Transaction[]> {
  return prisma.transaction.findMany({
    orderBy: { createdAt: "desc" },
    take: limit,
  });
}
