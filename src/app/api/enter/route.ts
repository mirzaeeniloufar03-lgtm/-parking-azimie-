import { NextResponse } from "next/server";
import { parkCar } from "@/lib/parking";

export const dynamic = "force-dynamic";

export async function POST(request: Request) {
  let body: { licensePlate?: unknown; entryHour?: unknown };
  try {
    body = await request.json();
  } catch {
    return NextResponse.json(
      { error: "Invalid JSON body" },
      { status: 400 }
    );
  }

  const plate = typeof body.licensePlate === "string" ? body.licensePlate.trim() : "";
  const entryHour = Number(body.entryHour);

  if (!plate) {
    return NextResponse.json(
      { error: "License plate is required" },
      { status: 400 }
    );
  }
  if (!Number.isInteger(entryHour) || entryHour < 0 || entryHour > 23) {
    return NextResponse.json(
      { error: "Entry hour must be an integer between 0 and 23" },
      { status: 400 }
    );
  }

  const result = await parkCar(plate, entryHour);
  if (!result.ok) {
    return NextResponse.json({ error: result.error }, { status: 409 });
  }

  const s = result.spot;
  return NextResponse.json(
    {
      success: true,
      licensePlate: plate,
      entryHour,
      position: s.position,
      floor: s.floor,
      space: s.space,
    },
    { status: 201 }
  );
}
