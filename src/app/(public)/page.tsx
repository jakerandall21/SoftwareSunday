import { redirect } from "next/navigation";
import { getLatestPublishedIssue } from "@/lib/actions/issues";
import { getSnapshot } from "@/lib/actions/snapshots";
import { IssuePageContent } from "@/components/issue/issue-page-content";

export const dynamic = "force-dynamic";

export default async function HomePage() {
  const latestIssue = await getLatestPublishedIssue();

  if (!latestIssue) {
    return (
      <div className="flex flex-col items-center justify-center py-20 space-y-4">
        <h1 className="text-3xl font-bold">Software Sunday</h1>
        <p className="text-muted-foreground text-lg">No issues published yet. Check back soon.</p>
      </div>
    );
  }

  const snapshot = await getSnapshot(latestIssue.slug);
  if (!snapshot) {
    redirect(`/issues/${latestIssue.slug}`);
  }

  return <IssuePageContent data={snapshot} />;
}
