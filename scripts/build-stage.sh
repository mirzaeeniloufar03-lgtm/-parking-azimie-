#!/usr/bin/env bash
# Builds the ZCode Sites stage for Parking Azimie.
# Run from the project root:  bash scripts/build-stage.sh
set -euo pipefail

PROJ="/home/z/my-project/parking-app"
STAGE="$PROJ/.zcode-site/stage"

echo ">> Cleaning old stage"
rm -rf "$STAGE"
mkdir -p "$STAGE"

echo ">> Copying standalone server (server.js + .next + node_modules)"
# standalone/parking-app/ is the app root (server.js lives there)
cp -r "$PROJ/.next/standalone/parking-app/." "$STAGE/"

echo ">> Copying static assets (.next/static) — not included by standalone"
mkdir -p "$STAGE/.next"
cp -r "$PROJ/.next/static" "$STAGE/.next/static"

echo ">> Copying Prisma generated client + engine into stage node_modules"
mkdir -p "$STAGE/node_modules/.prisma"
cp -r "$PROJ/node_modules/.prisma/client" "$STAGE/node_modules/.prisma/client"
# Also ensure @prisma/client is at the top level (standalone may have put it in a nested path)
if [ ! -d "$STAGE/node_modules/@prisma/client" ]; then
  mkdir -p "$STAGE/node_modules/@prisma"
  cp -r "$PROJ/node_modules/@prisma/client" "$STAGE/node_modules/@prisma/client"
fi

echo ">> Copying prisma schema"
mkdir -p "$STAGE/prisma"
cp "$PROJ/prisma/schema.prisma" "$STAGE/prisma/schema.prisma"

echo ">> Copying init-db script"
mkdir -p "$STAGE/scripts"
cp "$PROJ/scripts/init-db.mjs" "$STAGE/scripts/init-db.mjs"

echo ">> Copying public/ if it exists"
if [ -d "$PROJ/public" ]; then
  cp -r "$PROJ/public" "$STAGE/public"
fi

echo ">> Writing start.sh"
cat > "$STAGE/start.sh" << 'STARTEOF'
#!/usr/bin/env bash
# ZCode Sites start.sh for Parking Azimie (Next.js standalone + Prisma + SQLite).
# Runs in the foreground on 0.0.0.0:3000.
set -euo pipefail
cd "$(dirname "${BASH_SOURCE[0]}")"

export NODE_ENV=production
export PORT="${PORT:-3000}"
export HOST=0.0.0.0 HOSTNAME=0.0.0.0
export NODE_OPTIONS="${NODE_OPTIONS:---max-old-space-size=768}"

# Persistent (per-instance) writable storage for the SQLite file.
export DATA_DIR="${DATA_DIR:-$PWD/data}"
mkdir -p "$DATA_DIR"

# Point Prisma at the persistent SQLite database file.
export DATABASE_URL="file:$DATA_DIR/dev.db"

# Create the DB schema using Node's built-in node:sqlite (no prisma CLI needed).
# Idempotent — safe on every boot.
node scripts/init-db.mjs

# Start the Next.js standalone production server.
exec node server.js
STARTEOF
chmod +x "$STAGE/start.sh"

echo ">> Stage size:"
du -sh "$STAGE"
echo ""
echo ">> Stage tree (top 2 levels):"
find "$STAGE" -maxdepth 2 -type f -o -type d | head -40 | sed "s|$STAGE|<stage>|"
echo ""
echo ">> Done. Stage at: $STAGE"
