"use client";

import { Separator } from "@/components/ui/separator";
import { IndexComparisonChart } from "@/components/charts/index-comparison-chart";
import { SaasPerformanceTable } from "@/components/charts/saas-performance-table";
import type { SnapshotMarketData } from "@/types";

export function MarketMoves({
  intro,
  marketData,
}: {
  intro: string;
  marketData: SnapshotMarketData;
}) {
  return (
    <div className="space-y-6">
      <h2 className="text-2xl font-bold">Market Moves</h2>
      {intro && <p className="text-muted-foreground leading-relaxed">{intro}</p>}

      <div className="space-y-8">
        <div>
          <h3 className="text-lg font-semibold mb-4">Index Comparison</h3>
          <IndexComparisonChart data={marketData.indexComparison} />
        </div>

        <Separator />

        <div>
          <h3 className="text-lg font-semibold mb-4">Top 10 SaaS Performance</h3>
          <SaasPerformanceTable data={marketData.topSaas} />
        </div>
      </div>
    </div>
  );
}
