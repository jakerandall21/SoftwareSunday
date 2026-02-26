"use client";

import { useState, useMemo } from "react";
import { TrendItem } from "./trend-item";
import { GroupingToggle, type GroupBy } from "./grouping-toggle";
import type { SnapshotTrend } from "@/types";

export function TrendFeed({ trends }: { trends: SnapshotTrend[] }) {
  const [groupBy, setGroupBy] = useState<GroupBy>("org");

  const grouped = useMemo(() => {
    const map = new Map<string, SnapshotTrend[]>();
    for (const trend of trends) {
      const key = groupBy === "org" ? trend.org : trend.category.replace(/_/g, " ");
      if (!map.has(key)) map.set(key, []);
      map.get(key)!.push(trend);
    }
    return Array.from(map.entries()).sort(([a], [b]) => a.localeCompare(b));
  }, [trends, groupBy]);

  if (trends.length === 0) {
    return <p className="text-sm text-muted-foreground text-center py-4">No tech trends for this issue.</p>;
  }

  return (
    <div className="space-y-6">
      <GroupingToggle selected={groupBy} onChange={setGroupBy} />

      {grouped.map(([group, items]) => (
        <div key={group} className="space-y-3">
          <h4 className="text-sm font-semibold uppercase tracking-wider text-muted-foreground border-b pb-1">
            {group}
          </h4>
          {items.map((item) => (
            <TrendItem key={item.id} item={item} />
          ))}
        </div>
      ))}
    </div>
  );
}
