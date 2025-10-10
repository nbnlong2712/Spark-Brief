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
  const { saved, creatorId } = (await request.json().catch(() => ({}))) as {
    saved?: boolean;
    creatorId?: string;
  };

  const briefId = params.id;
  const targetCreatorId = creatorId ?? DEFAULT_MATCHMAKING_CREATOR_ID;
  const nextValue = Boolean(saved ?? true);

  try {
    const supabase = getSupabaseServerClient();

    if (nextValue) {
      const { error } = await supabase.from("match_feedback").upsert(
        {
          brief_id: briefId,
          creator_id: targetCreatorId,
          feedback: "saved",
        },
        {
          onConflict: "brief_id,creator_id,feedback",
        }
      );

      if (error) {
        throw error;
      }
    } else {
      const { error } = await supabase
        .from("match_feedback")
        .delete()
        .eq("brief_id", briefId)
        .eq("creator_id", targetCreatorId)
        .eq("feedback", "saved");

      if (error) {
        throw error;
      }
    }

    return NextResponse.json({
      ok: true,
      saved: nextValue,
      message: nextValue ? "Brief saved." : "Brief removed from saved list.",
    });
  } catch (error) {
    const response = NextResponse.json(
      {
        ok: true,
        fromMock: true,
        saved: nextValue,
        message: nextValue
          ? "Saved locally. Connect Supabase to persist this action."
          : "Removed locally. Connect Supabase to persist this action.",
        error: error instanceof Error ? error.message : String(error),
      },
      { status: 200 }
    );
    return response;
  }
};
