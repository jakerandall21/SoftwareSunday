import { format, parseISO } from "date-fns";
import type { SnapshotIssue } from "@/types";

export function IssueHeader({ issue }: { issue: SnapshotIssue }) {
  return (
    <header className="space-y-4">
      <div className="space-y-2">
        <h1 className="text-3xl font-bold tracking-tight">{issue.title}</h1>
        <p className="text-muted-foreground">
          Week of {format(parseISO(issue.weekStart), "MMM d")} &ndash;{" "}
          {format(parseISO(issue.weekEnd), "MMM d, yyyy")}
          {issue.revision > 1 && <span className="ml-2 text-xs">(Revision {issue.revision})</span>}
        </p>
      </div>

      {issue.headline && (
        <p className="text-xl text-foreground/80">{issue.headline}</p>
      )}

      {issue.keyTakeaways.length > 0 && (
        <div className="border-l-4 border-primary pl-4 space-y-1">
          <p className="text-sm font-semibold uppercase tracking-wider text-muted-foreground">Key Takeaways</p>
          <ul className="space-y-1">
            {issue.keyTakeaways.map((t, i) => (
              <li key={i} className="text-sm">{t}</li>
            ))}
          </ul>
        </div>
      )}

      {issue.publishedAt && (
        <p className="text-xs text-muted-foreground">
          Published {format(parseISO(issue.publishedAt), "MMM d, yyyy 'at' h:mm a")}
        </p>
      )}
    </header>
  );
}
