import { NextResponse } from "next/server";
import { refreshMatches } from "@/features/matching/lib/matchingService";

export const dynamic = "force-dynamic";

export const POST = async (request: Request) => {
  const payload = await request.json().catch(() => ({}));
  const {
    creatorIds,
    limit,
    config,
  }: {
    creatorIds?: string[];
    limit?: number;
    config?: Record<string, unknown>;
  } = payload ?? {};

  const result = await refreshMatches({
    creatorIds,
    limitPerCreator: typeof limit === "number" ? limit : undefined,
    configOverride: config ?? undefined,
  });

  if (result.error) {
    return NextResponse.json(
      {
        error: result.error,
        fromMock: result.fromMock,
      },
      { status: 500 }
    );
  }

  return NextResponse.json(result);
};
