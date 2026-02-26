"use client";

import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Badge } from "@/components/ui/badge";
import { IssueForm } from "./issue-form";
import { DealsEditor } from "./deals-editor";
import { AcquisitionsEditor } from "./acquisitions-editor";
import { TrendsEditor } from "./trends-editor";
import { MarketStatus } from "./market-status";
import { PublishPanel } from "./publish-panel";
import { IssuePreview } from "./issue-preview";
import type { Issue, VcDeal, Acquisition, TechTrendItem, Source, IssueSnapshot } from "@/generated/prisma/client";

type IssueWithRelations = Issue & {
  vcDeals: (VcDeal & { sources: Source[] })[];
  acquisitions: (Acquisition & { sources: Source[] })[];
  trendItems: (TechTrendItem & { sources: Source[] })[];
  snapshots: IssueSnapshot[];
};

const statusColors = {
  DRAFT: "secondary" as const,
  PUBLISHED: "default" as const,
  SUPERSEDED: "outline" as const,
};

export function IssueEditor({ issue }: { issue: IssueWithRelations }) {
  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-bold">{issue.title || "Untitled Issue"}</h1>
          <p className="text-sm text-muted-foreground">
            {issue.slug} · Revision {issue.revision}
          </p>
        </div>
        <Badge variant={statusColors[issue.status]}>{issue.status}</Badge>
      </div>

      <Tabs defaultValue="content" className="w-full">
        <TabsList className="grid w-full grid-cols-6">
          <TabsTrigger value="content">Content</TabsTrigger>
          <TabsTrigger value="markets">Markets</TabsTrigger>
          <TabsTrigger value="deals">Deals</TabsTrigger>
          <TabsTrigger value="trends">Trends</TabsTrigger>
          <TabsTrigger value="preview">Preview</TabsTrigger>
          <TabsTrigger value="publish">Publish</TabsTrigger>
        </TabsList>

        <TabsContent value="content">
          <IssueForm issue={issue} />
        </TabsContent>

        <TabsContent value="markets">
          <MarketStatus />
        </TabsContent>

        <TabsContent value="deals">
          <div className="space-y-8">
            <DealsEditor issueId={issue.id} deals={issue.vcDeals} />
            <AcquisitionsEditor issueId={issue.id} acquisitions={issue.acquisitions} />
          </div>
        </TabsContent>

        <TabsContent value="trends">
          <TrendsEditor issueId={issue.id} items={issue.trendItems} />
        </TabsContent>

        <TabsContent value="preview">
          <IssuePreview issueId={issue.id} />
        </TabsContent>

        <TabsContent value="publish">
          <PublishPanel issue={issue} />
        </TabsContent>
      </Tabs>
    </div>
  );
}
