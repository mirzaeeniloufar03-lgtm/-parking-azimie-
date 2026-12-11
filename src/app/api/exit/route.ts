import { NextResponse } from "next/server";
import { exitCar } from "@/lib/parking";

export const dynamic = "force-dynamic";

export async function POST(request: Request) {
  let body: { licensePlate?: unknown; exitHour?: unknown };
  try {
    body = await request.json();
  } catch {
    return NextResponse.json(
      { error: "Invalid JSON body" },
      { status: 400 }
    );
  }

  const plate = typeof body.licensePlate === "string" ? body.licensePlate.trim() : "";
  const exitHour = Number(body.exitHour);

  if (!plate) {
    return NextResponse.json(
      { error: "License plate is required" },
      { status: 400 }
    );
  }
  if (!Number.isInteger(exitHour) || exitHour < 0 || exitHour > 23) {
    return NextResponse.json(
      { error: "Exit hour must be an integer between 0 and 23" },
      { status: 400 }
    );
  }

  const result = await exitCar(plate, exitHour);
  if (!result.ok) {
    return NextResponse.json({ error: result.error }, { status: 404 });
  }

  const t = result.transaction;
  return NextResponse.json({
    success: true,
    licensePlate: t.licensePlate,
    exitHour,
    durationHours: t.durationHours,
    fee: t.fee,
    position: t.position,
  });
}
