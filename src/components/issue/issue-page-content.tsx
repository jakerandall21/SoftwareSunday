"use client";

import { IssueHeader } from "./issue-header";
import { SectionNav } from "./section-nav";
import { MarketMoves } from "./market-moves";
import { DealDownload } from "./deal-download";
import { TechTrends } from "./tech-trends";
import type { SnapshotData } from "@/types";

export function IssuePageContent({ data }: { data: SnapshotData }) {
  return (
    <div className="space-y-12">
      <IssueHeader issue={data.issue} />
      <SectionNav />

      <section id="market-moves">
        <MarketMoves intro={data.issue.introMarkets} marketData={data.marketData} />
      </section>

      <section id="deal-download">
        <DealDownload intro={data.issue.introDeals} deals={data.deals} />
      </section>

      <section id="tech-trends">
        <TechTrends intro={data.issue.introTrends} trends={data.trends} />
      </section>
    </div>
  );
}
