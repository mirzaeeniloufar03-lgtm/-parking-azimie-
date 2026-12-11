/**
 * Creates the SQLite schema at startup using Node's built-in `node:sqlite`
 * (available in Node 24+), so the app doesn't need the `prisma` CLI at runtime.
 *
 * The table definitions mirror `prisma/schema.prisma` exactly. Safe to run
 * on every boot — `CREATE TABLE IF NOT EXISTS` is idempotent.
 *
 * Usage:  node init-db.mjs
 * Reads DATABASE_URL env var (format: "file:/path/to/dev.db").
 */
import { DatabaseSync } from "node:sqlite";

const rawUrl = process.env.DATABASE_URL || "file:./dev.db";
const dbPath = rawUrl.replace(/^file:/, "");

const db = new DatabaseSync(dbPath);

db.exec(`
  CREATE TABLE IF NOT EXISTS "ParkingSpot" (
    "id"           INTEGER PRIMARY KEY AUTOINCREMENT,
    "position"     INTEGER NOT NULL,
    "licensePlate" TEXT,
    "entryHour"    INTEGER,
    "updatedAt"    DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP
  );
  CREATE UNIQUE INDEX IF NOT EXISTS "ParkingSpot_position_key"
    ON "ParkingSpot"("position");

  CREATE TABLE IF NOT EXISTS "Transaction" (
    "id"            INTEGER PRIMARY KEY AUTOINCREMENT,
    "licensePlate"  TEXT NOT NULL,
    "position"      INTEGER NOT NULL,
    "entryHour"     INTEGER NOT NULL,
    "exitHour"      INTEGER NOT NULL,
    "durationHours" INTEGER NOT NULL,
    "fee"           INTEGER NOT NULL,
    "createdAt"     DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP
  );
  CREATE INDEX IF NOT EXISTS "Transaction_licensePlate_index"
    ON "Transaction"("licensePlate");
`);

db.close();
console.log("[init-db] schema ready at", dbPath);
