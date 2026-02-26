"use client";

import { Button } from "@/components/ui/button";

export type GroupBy = "org" | "category";

export function GroupingToggle({
  selected,
  onChange,
}: {
  selected: GroupBy;
  onChange: (g: GroupBy) => void;
}) {
  return (
    <div className="flex gap-1">
      <Button
        variant={selected === "org" ? "default" : "outline"}
        size="sm"
        onClick={() => onChange("org")}
        className="text-xs"
      >
        By Organization
      </Button>
      <Button
        variant={selected === "category" ? "default" : "outline"}
        size="sm"
        onClick={() => onChange("category")}
        className="text-xs"
      >
        By Category
      </Button>
    </div>
  );
}
