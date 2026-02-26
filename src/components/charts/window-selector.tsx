"use client";

import { Button } from "@/components/ui/button";

export type TimeWindow = "1W" | "1M" | "YTD" | "1Y";

const WINDOWS: TimeWindow[] = ["1W", "1M", "YTD", "1Y"];

export function WindowSelector({
  selected,
  onChange,
}: {
  selected: TimeWindow;
  onChange: (w: TimeWindow) => void;
}) {
  return (
    <div className="flex gap-1">
      {WINDOWS.map((w) => (
        <Button
          key={w}
          variant={selected === w ? "default" : "outline"}
          size="sm"
          onClick={() => onChange(w)}
          className="text-xs px-3"
        >
          {w}
        </Button>
      ))}
    </div>
  );
}
