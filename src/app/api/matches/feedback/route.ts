import { NextResponse } from "next/server";
import { getSupabaseServerClient } from "@/lib/supabase/server";
import { DEFAULT_MATCHMAKING_CREATOR_ID } from "@/features/matching/lib/matchingService";

export const dynamic = "force-dynamic";

const FEEDBACK_VALUES = new Set(["positive", "negative", "not_interested", "saved"]);

export const POST = async (request: Request) => {
  const body = await request.json().catch(() => ({}));
  const creatorId =
    typeof body.creatorId === "string" ? body.creatorId : DEFAULT_MATCHMAKING_CREATOR_ID;
  const briefId = typeof body.briefId === "string" ? body.briefId : undefined;
  const feedback = typeof body.feedback === "string" ? body.feedback : undefined;
  const reason = typeof body.reason === "string" ? body.reason : null;

  if (!briefId || !feedback || !FEEDBACK_VALUES.has(feedback)) {
    return NextResponse.json(
      { error: "Invalid feedback payload" },
      { status: 400 }
    );
  }

  try {
    const supabase = getSupabaseServerClient();

    const { error: insertError } = await supabase
      .from("match_feedback")
      .insert({
        brief_id: briefId,
        creator_id: creatorId,
        feedback,
        reason,
      });

    if (insertError) {
      throw insertError;
    }

    const { data: existing } = await supabase
      .from("brief_matches")
      .select(
        "feedback_positive_count, feedback_negative_count, dismissed"
      )
      .eq("brief_id", briefId)
      .eq("creator_id", creatorId)
      .maybeSingle();

    const positiveCount = existing?.feedback_positive_count ?? 0;
    const negativeCount = existing?.feedback_negative_count ?? 0;

    const isPositive = feedback === "positive" || feedback === "saved";
    const isNegative = feedback === "negative" || feedback === "not_interested";

    const { error: updateError } = await supabase
      .from("brief_matches")
      .update({
        feedback_positive_count: positiveCount + (isPositive ? 1 : 0),
        feedback_negative_count: negativeCount + (isNegative ? 1 : 0),
        dismissed: feedback === "not_interested" ? true : existing?.dismissed ?? false,
        last_feedback_at: new Date().toISOString(),
      })
      .eq("brief_id", briefId)
      .eq("creator_id", creatorId);

    if (updateError) {
      throw updateError;
    }

    return NextResponse.json({ ok: true });
  } catch (error) {
    const message =
      error instanceof Error ? error.message : "Unable to record feedback.";
    return NextResponse.json(
      {
        ok: false,
        fromMock: true,
        error: message,
      },
      { status: 200 }
    );
  }
};
