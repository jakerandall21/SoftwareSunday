"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { updateIssue } from "@/lib/actions/issues";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { Label } from "@/components/ui/label";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import type { Issue } from "@/generated/prisma/client";

export function IssueForm({ issue }: { issue: Issue }) {
  const router = useRouter();
  const [saving, setSaving] = useState(false);
  const [title, setTitle] = useState(issue.title);
  const [headline, setHeadline] = useState(issue.headline);
  const [takeaway1, setTakeaway1] = useState(issue.keyTakeaways[0] || "");
  const [takeaway2, setTakeaway2] = useState(issue.keyTakeaways[1] || "");
  const [takeaway3, setTakeaway3] = useState(issue.keyTakeaways[2] || "");
  const [introMarkets, setIntroMarkets] = useState(issue.introMarkets);
  const [introDeals, setIntroDeals] = useState(issue.introDeals);
  const [introTrends, setIntroTrends] = useState(issue.introTrends);

  async function handleSave() {
    setSaving(true);
    try {
      await updateIssue(issue.id, {
        title,
        headline,
        keyTakeaways: [takeaway1, takeaway2, takeaway3].filter(Boolean),
        introMarkets,
        introDeals,
        introTrends,
      });
      router.refresh();
    } finally {
      setSaving(false);
    }
  }

  return (
    <div className="space-y-6">
      <Card>
        <CardHeader>
          <CardTitle>Issue Details</CardTitle>
        </CardHeader>
        <CardContent className="space-y-4">
          <div className="space-y-2">
            <Label htmlFor="title">Title</Label>
            <Input id="title" value={title} onChange={(e) => setTitle(e.target.value)} />
          </div>
          <div className="space-y-2">
            <Label htmlFor="headline">Headline</Label>
            <Input id="headline" value={headline} onChange={(e) => setHeadline(e.target.value)} placeholder="One-line headline for the issue" />
          </div>
        </CardContent>
      </Card>

      <Card>
        <CardHeader>
          <CardTitle>Key Takeaways (max 3)</CardTitle>
        </CardHeader>
        <CardContent className="space-y-3">
          <Input value={takeaway1} onChange={(e) => setTakeaway1(e.target.value)} placeholder="Takeaway 1" />
          <Input value={takeaway2} onChange={(e) => setTakeaway2(e.target.value)} placeholder="Takeaway 2" />
          <Input value={takeaway3} onChange={(e) => setTakeaway3(e.target.value)} placeholder="Takeaway 3" />
        </CardContent>
      </Card>

      <Card>
        <CardHeader>
          <CardTitle>Section Intros</CardTitle>
        </CardHeader>
        <CardContent className="space-y-4">
          <div className="space-y-2">
            <Label htmlFor="introMarkets">Market Moves Intro (2-4 sentences)</Label>
            <Textarea id="introMarkets" value={introMarkets} onChange={(e) => setIntroMarkets(e.target.value)} rows={3} />
          </div>
          <div className="space-y-2">
            <Label htmlFor="introDeals">Deal Download Intro (2-4 sentences)</Label>
            <Textarea id="introDeals" value={introDeals} onChange={(e) => setIntroDeals(e.target.value)} rows={3} />
          </div>
          <div className="space-y-2">
            <Label htmlFor="introTrends">Tech Trends Intro (2-4 sentences)</Label>
            <Textarea id="introTrends" value={introTrends} onChange={(e) => setIntroTrends(e.target.value)} rows={3} />
          </div>
        </CardContent>
      </Card>

      <div className="flex justify-end">
        <Button onClick={handleSave} disabled={saving || issue.status !== "DRAFT"}>
          {saving ? "Saving..." : "Save Changes"}
        </Button>
      </div>
    </div>
  );
}
