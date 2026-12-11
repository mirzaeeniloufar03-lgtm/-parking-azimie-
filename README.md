# Parking Azimie

A smart parking management web app for **100 spaces across 10 floors**, faithfully porting a Python CLI script into a full-stack Next.js application.

> Built by a developer, for developers. See the footer of the app for the maintainer's name and support email.

## Features

- **Live parking grid** — visual 10×10 dashboard of all 100 spots, color-coded for empty/occupied, auto-refreshing.
- **Vehicle entry** — register an arriving car by license plate + entry hour; the system assigns the first free spot and reports the floor + space.
- **Vehicle exit** — enter the license plate + exit hour; the system computes the parked duration and the fee and frees the spot.
- **Final report** — totals across all transactions: total cars, total hours billed, total revenue.
- **Police report** — given the current hour, flags every car that has been parked for more than 12 hours.

## Business rules (mirror the original Python script)

| Rule | Value |
| --- | --- |
| Total spots | 100 |
| Floors | 10 (each floor has 10 spaces) |
| Floor of position `i` | `i // 10 + 1` |
| Space of position `i` | `i % 10 + 1` |
| Rate | **20,000 Rial / hour** |
| Police threshold | > 12 hours |

## Tech stack

- **Next.js 16** (App Router) + **React 19** + **TypeScript**
- **Tailwind CSS v4** (professional light theme, brand blue `#2563EB`)
- **Prisma** + **SQLite** (`prisma/dev.db`)
- **lucide-react** icons, **Inter** font via `next/font/google`

## Project structure

```
parking-azimie/
├── prisma/
│   └── schema.prisma          # ParkingSpot + Transaction models
├── src/
│   ├── app/
│   │   ├── layout.tsx         # Root layout (Navbar + Footer)
│   │   ├── page.tsx           # Home
│   │   ├── dashboard/page.tsx # 10x10 parking grid
│   │   ├── vehicles/page.tsx  # Entry + Exit forms
│   │   ├── report/page.tsx    # Final bill (totals)
│   │   ├── police/page.tsx    # Cars exceeding 12h
│   │   └── api/
│   │       ├── spots/route.ts   # GET all 100 spots
│   │       ├── enter/route.ts   # POST a car entering
│   │       ├── exit/route.ts    # POST a car exiting
│   │       ├── report/route.ts  # GET totals + transactions
│   │       └── police/route.ts  # GET flagged cars
│   ├── components/
│   │   ├── Navbar.tsx
│   │   └── Footer.tsx
│   └── lib/
│       ├── site.ts      # Central config (rate, developer info, etc.)
│       ├── prisma.ts    # Prisma client singleton
│       ├── parking.ts   # Core parking operations
│       └── format.ts    # Rial formatting, floor/space helpers
├── package.json
├── next.config.ts
├── tsconfig.json
└── tailwind / postcss configs
```

## Getting started

```bash
# 1. Install dependencies
npm install

# 2. Generate the Prisma client + create the SQLite database
npx prisma generate
npx prisma db push

# 3. Run the dev server
npm run dev
# open http://localhost:3000
```

The 100 parking spots are seeded lazily on the first `GET /api/spots` request — no manual seed step needed.

## Personalising the app

Edit **`src/lib/site.ts`** to set:

- `developerName` — your name (shown in the footer and the "About the Developer" section)
- `developerEmail` — your email (rendered as a `mailto:` link)
- `ratePerHour`, `policeThresholdHours`, `totalSpots` — business constants

## API reference

| Method | Endpoint | Body / Query | Returns |
| --- | --- | --- | --- |
| GET | `/api/spots` | — | All 100 spots with `position`, `floor`, `space`, `occupied`, `licensePlate`, `entryHour` |
| POST | `/api/enter` | `{ licensePlate, entryHour }` | Assigned `position`, `floor`, `space` |
| POST | `/api/exit` | `{ licensePlate, exitHour }` | `durationHours`, `fee` |
| GET | `/api/report` | — | `totalCars`, `totalHours`, `totalRevenue`, recent transactions |
| GET | `/api/police?hour=N` | `hour` (0–23) | Cars flagged for police (parked > 12h) |

## Original Python source

This app is a direct port of the following Python CLI:

```python
parking = [None] * 100      # 100 spots
cars = 0                    # total cars ever entered
hours = 0                   # total billed hours
price = 0                   # total revenue (Rial)

# 1. Bill:   find first empty spot, store [plate, entry_hour]
# 2. Free:   count empty spots
# 3. Exit:   h_final = h_exit - entry_hour, fee = h_final * 20000
# 4. Police: flag cars where (h_now - entry_hour) > 12
# 5. Final:  print totals and stop
```

## License

MIT — free to use, modify and share.
