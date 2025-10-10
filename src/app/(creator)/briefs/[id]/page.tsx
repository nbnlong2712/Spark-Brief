import { notFound } from "next/navigation";
import type { Metadata } from "next";
import { SiteHeader } from "@/components/SiteHeader";
import { SiteFooter } from "@/components/SiteFooter";
import { BriefDetails } from "@/features/briefs/components/BriefDetails";
import { fetchBriefDetails, getBriefDetailsCached } from "@/features/briefs/lib/fetchBriefDetails";
import { DEFAULT_MATCHMAKING_CREATOR_ID } from "@/features/matching/lib/matchingService";

type PageProps = {
  params: {
    id: string;
  };
};

export const dynamic = "force-dynamic";

export const generateMetadata = async ({ params }: PageProps): Promise<Metadata> => {
  const result = await fetchBriefDetails(params.id, DEFAULT_MATCHMAKING_CREATOR_ID);

  if (!result.brief) {
    return {
      title: "Brief not found · SparkBrief",
    };
  }

  return {
    title: `${result.brief.title} · SparkBrief`,
    description: result.brief.objective.slice(0, 140),
  };
};

const BriefDetailsPage = async ({ params }: PageProps) => {
  const result = await getBriefDetailsCached(params.id, DEFAULT_MATCHMAKING_CREATOR_ID);

  if (!result.brief) {
    notFound();
  }

  return (
    <main className="min-h-screen bg-slate-950 text-slate-100">
      <div className="relative mx-auto flex w-full max-w-[1400px] flex-col gap-12 px-6 pb-14 pt-10 md:px-10 lg:px-16">
        <SiteHeader />
        <BriefDetails
          brief={result.brief}
          creatorId={DEFAULT_MATCHMAKING_CREATOR_ID}
          fallbackUsed={result.fromCache}
          error={result.error}
        />
      </div>
    </main>
  );
};

export default BriefDetailsPage;
