import { NextResponse } from "next/server";
import { getReport } from "@/lib/parking";

export const dynamic = "force-dynamic";

export async function GET() {
  const report = await getReport();
  return NextResponse.json(report);
}
