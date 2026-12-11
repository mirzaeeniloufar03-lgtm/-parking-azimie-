import { NextResponse } from "next/server";
import { getAllSpots } from "@/lib/parking";

export const dynamic = "force-dynamic";

export async function GET() {
  const spots = await getAllSpots();
  return NextResponse.json({ spots });
}
