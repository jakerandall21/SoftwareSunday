"use client";

import { Separator } from "@/components/ui/separator";
import { TopDealCards } from "@/components/deals/top-deal-cards";
import { VcDealsTable } from "@/components/deals/vc-deals-table";
import { MaTable } from "@/components/deals/ma-table";
import type { SnapshotDeals } from "@/types";

export function DealDownload({
  intro,
  deals,
}: {
  intro: string;
  deals: SnapshotDeals;
}) {
  return (
    <div className="space-y-6">
      <h2 className="text-2xl font-bold">Deal Download</h2>
      {intro && <p className="text-muted-foreground leading-relaxed">{intro}</p>}

      {deals.topDeals.length > 0 && (
        <>
          <TopDealCards deals={deals.topDeals} />
          <Separator />
        </>
      )}

      <div className="space-y-8">
        {deals.vcDeals.length > 0 && (
          <div>
            <h3 className="text-lg font-semibold mb-4">VC Deals</h3>
            <VcDealsTable deals={deals.vcDeals} />
          </div>
        )}

        {deals.acquisitions.length > 0 && (
          <>
            <Separator />
            <div>
              <h3 className="text-lg font-semibold mb-4">M&A</h3>
              <MaTable acquisitions={deals.acquisitions} />
            </div>
          </>
        )}
      </div>
    </div>
  );
}
