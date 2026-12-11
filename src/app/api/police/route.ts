import { NextResponse } from "next/server";
import { flaggedForPolice } from "@/lib/parking";
import { siteConfig } from "@/lib/site";

export const dynamic = "force-dynamic";

export async function GET(request: Request) {
  const { searchParams } = new URL(request.url);
  const raw = searchParams.get("hour");
  const hour = Number(raw);

  if (raw === null || !Number.isInteger(hour) || hour < 0 || hour > 23) {
    return NextResponse.json(
      {
        error: "Query parameter `hour` must be an integer between 0 and 23.",
      },
      { status: 400 }
    );
  }

  const flagged = await flaggedForPolice(hour);
  return NextResponse.json({
    hour,
    threshold: siteConfig.policeThresholdHours,
    flagged,
  });
}
