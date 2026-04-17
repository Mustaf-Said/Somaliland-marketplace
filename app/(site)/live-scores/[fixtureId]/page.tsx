import { notFound } from "next/navigation";
import MatchDetailView from "@/components/live-football/match-detail-view";

export const dynamic = "force-dynamic";

type MatchDetailPageProps = {
  params: Promise<{
    fixtureId: string;
  }>;
};

export default async function MatchDetailPage({ params }: MatchDetailPageProps) {
  const { fixtureId } = await params;
  const parsedFixtureId = Number(fixtureId);

  if (!Number.isFinite(parsedFixtureId) || parsedFixtureId <= 0) {
    notFound();
  }

  return <MatchDetailView fixtureId={parsedFixtureId} />;
}
