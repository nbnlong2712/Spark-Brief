import { NextResponse } from "next/server";
import { collectRawTrendSignals } from "@/features/trends/lib/trendSources";
import { saveTrends } from "@/features/trends/lib/trendService";

export const dynamic = "force-dynamic";

export const POST = async (request: Request) => {
  const { date } = await request.json().catch(() => ({ date: undefined }));
  const targetDate =
    typeof date === "string" ? date : new Date().toISOString().slice(0, 10);

  try {
    const signals = await collectRawTrendSignals();
    const trends = await saveTrends(targetDate, signals);

    return NextResponse.json({
      date: targetDate,
      inserted: trends.length,
    });
  } catch (error) {
    return NextResponse.json(
      {
        error:
          error instanceof Error ? error.message : "Unable to refresh trends.",
      },
      { status: 500 }
    );
  }
};
