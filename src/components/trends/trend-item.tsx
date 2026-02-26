"use client";

import { useState } from "react";
import { Badge } from "@/components/ui/badge";
import { SourceBadge } from "@/components/deals/source-badge";
import { ChevronRight } from "lucide-react";
import type { SnapshotTrend } from "@/types";

const categoryColors: Record<string, string> = {
  MODEL_RELEASE: "bg-blue-100 text-blue-800",
  PRODUCT_LAUNCH: "bg-green-100 text-green-800",
  RESEARCH: "bg-purple-100 text-purple-800",
  INFRASTRUCTURE: "bg-orange-100 text-orange-800",
  POLICY: "bg-red-100 text-red-800",
  PARTNERSHIP: "bg-cyan-100 text-cyan-800",
  OTHER: "bg-gray-100 text-gray-800",
};

export function TrendItem({ item }: { item: SnapshotTrend }) {
  const [expanded, setExpanded] = useState(false);

  return (
    <div
      className="border rounded-lg p-4 cursor-pointer hover:bg-muted/30 transition-colors"
      onClick={() => setExpanded(!expanded)}
    >
      <div className="flex items-start justify-between">
        <div className="flex items-start gap-3">
          <ChevronRight
            className={`h-4 w-4 mt-1 transition-transform ${expanded ? "rotate-90" : ""}`}
          />
          <div className="space-y-1">
            <div className="flex items-center gap-2">
              <span className="font-medium">{item.title}</span>
              <Badge variant="outline" className="text-xs">{item.org}</Badge>
              <span className={`text-xs px-2 py-0.5 rounded-full ${categoryColors[item.category] || categoryColors.OTHER}`}>
                {item.category.replace(/_/g, " ")}
              </span>
              {item.knownUnknown === "UNKNOWN" && (
                <Badge variant="destructive" className="text-xs">Unconfirmed</Badge>
              )}
            </div>

            {expanded && (
              <div className="space-y-2 pt-2">
                <p className="text-sm text-foreground/80">{item.commentary}</p>
                <div className="flex gap-1 flex-wrap">
                  {item.sources.map((s, i) => (
                    <SourceBadge key={i} source={s} />
                  ))}
                </div>
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
