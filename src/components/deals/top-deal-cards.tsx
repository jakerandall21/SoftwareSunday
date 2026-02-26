"use client";

import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { SourceBadge } from "./source-badge";
import type { SnapshotVcDeal, SnapshotAcquisition } from "@/types";

type Deal = SnapshotVcDeal | SnapshotAcquisition;

export function TopDealCards({ deals }: { deals: Deal[] }) {
  return (
    <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
      {deals.map((deal) => (
        <Card key={deal.id} className="border-2">
          <CardHeader className="pb-2">
            <div className="flex items-center justify-between">
              <CardTitle className="text-base">
                {deal.type === "vc" ? (deal as SnapshotVcDeal).company : `${(deal as SnapshotAcquisition).acquirer} → ${(deal as SnapshotAcquisition).target}`}
              </CardTitle>
              <Badge variant="outline" className="text-xs">
                {deal.type === "vc" ? "VC" : "M&A"}
              </Badge>
            </div>
          </CardHeader>
          <CardContent className="space-y-2">
            <div className="flex items-center gap-2 text-sm">
              {deal.type === "vc" && (deal as SnapshotVcDeal).roundSize && (
                <span className="font-semibold">{(deal as SnapshotVcDeal).roundSize}</span>
              )}
              {deal.type === "ma" && (deal as SnapshotAcquisition).dealValue && (
                <span className="font-semibold">{(deal as SnapshotAcquisition).dealValue}</span>
              )}
              {deal.type === "vc" && (deal as SnapshotVcDeal).stage && (
                <Badge variant="secondary" className="text-xs">
                  {(deal as SnapshotVcDeal).stage!.replace("_", " ")}
                </Badge>
              )}
            </div>

            {deal.type === "vc" && (deal as SnapshotVcDeal).keyInvestors.length > 0 && (
              <p className="text-xs text-muted-foreground">
                {(deal as SnapshotVcDeal).keyInvestors.join(", ")}
              </p>
            )}

            {deal.commentary && (
              <p className="text-sm text-foreground/80">{deal.commentary}</p>
            )}

            <div className="flex gap-1 flex-wrap">
              {deal.sources.map((s, i) => (
                <SourceBadge key={i} source={s} />
              ))}
            </div>
          </CardContent>
        </Card>
      ))}
    </div>
  );
}
