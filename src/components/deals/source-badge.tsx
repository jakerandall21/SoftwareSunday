import { Badge } from "@/components/ui/badge";
import { ExternalLink } from "lucide-react";
import type { SnapshotSource } from "@/types";

const qualityColors = {
  PRIMARY: "default" as const,
  REPUTABLE_SECONDARY: "secondary" as const,
  SECONDARY: "outline" as const,
};

export function SourceBadge({ source }: { source: SnapshotSource }) {
  return (
    <a href={source.url} target="_blank" rel="noopener noreferrer" className="inline-flex">
      <Badge variant={qualityColors[source.quality]} className="gap-1 text-xs cursor-pointer hover:opacity-80">
        {source.label || new URL(source.url).hostname}
        <ExternalLink className="h-3 w-3" />
      </Badge>
    </a>
  );
}
