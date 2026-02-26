"use client";

import { TrendFeed } from "@/components/trends/trend-feed";
import type { SnapshotTrend } from "@/types";

export function TechTrends({
  intro,
  trends,
}: {
  intro: string;
  trends: SnapshotTrend[];
}) {
  return (
    <div className="space-y-6">
      <h2 className="text-2xl font-bold">Tech Trends</h2>
      {intro && <p className="text-muted-foreground leading-relaxed">{intro}</p>}
      <TrendFeed trends={trends} />
    </div>
  );
}
