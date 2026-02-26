"use client";

import { useState, useEffect } from "react";
import { buildSnapshotData } from "@/lib/actions/snapshots";
import { IssuePageContent } from "@/components/issue/issue-page-content";
import type { SnapshotData } from "@/types";

export function IssuePreview({ issueId }: { issueId: string }) {
  const [data, setData] = useState<SnapshotData | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    setLoading(true);
    setError(null);
    buildSnapshotData(issueId)
      .then(setData)
      .catch((e) => setError(e instanceof Error ? e.message : "Failed to build preview"))
      .finally(() => setLoading(false));
  }, [issueId]);

  if (loading) return <p className="text-muted-foreground py-8 text-center">Building preview...</p>;
  if (error) return <p className="text-destructive py-8 text-center">{error}</p>;
  if (!data) return null;

  return (
    <div className="border rounded-lg p-6 bg-background">
      <p className="text-xs text-muted-foreground mb-4 uppercase tracking-wider">Preview Mode</p>
      <IssuePageContent data={data} />
    </div>
  );
}
