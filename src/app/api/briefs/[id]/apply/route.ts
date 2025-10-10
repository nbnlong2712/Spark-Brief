import { NextResponse } from "next/server";
import { getSupabaseServerClient } from "@/lib/supabase/server";
import { DEFAULT_MATCHMAKING_CREATOR_ID } from "@/features/matching/lib/matchingService";

export const dynamic = "force-dynamic";

type RouteParams = {
  params: {
    id: string;
  };
};

export const POST = async (request: Request, { params }: RouteParams) => {
  const { creatorId } = (await request.json().catch(() => ({}))) as {
    creatorId?: string;
  };

  const briefId = params.id;
  const targetCreatorId = creatorId ?? DEFAULT_MATCHMAKING_CREATOR_ID;

  try {
    const supabase = getSupabaseServerClient();

    const { data: existing, error: existingError } = await supabase
      .from("brief_claims")
      .select("id,status")
      .eq("brief_id", briefId)
      .eq("creator_id", targetCreatorId)
      .maybeSingle<{ id: string; status: string | null }>();

    if (existingError) {
      throw existingError;
    }

    if (existing) {
      return NextResponse.json({
        ok: true,
        status: existing.status ?? "claimed",
        message: "You have already expressed interest in this brief.",
      });
    }

    const { data, error } = await supabase
      .from("brief_claims")
      .insert({
        brief_id: briefId,
        creator_id: targetCreatorId,
        status: "claimed",
      })
      .select("status")
      .maybeSingle<{ status: string | null }>();

    if (error) {
      throw error;
    }

    return NextResponse.json({
      ok: true,
      status: data?.status ?? "claimed",
      message: "Interest submitted! The buyer will review your profile shortly.",
    });
  } catch (error) {
    return NextResponse.json(
      {
        ok: true,
        fromMock: true,
        status: "claimed",
        message: "Interest recorded locally. Connect Supabase to complete the workflow.",
        error: error instanceof Error ? error.message : String(error),
      },
      { status: 200 }
    );
  }
};
