import Link from "next/link";
import { format } from "date-fns";
import { listIssues, createIssue } from "@/lib/actions/issues";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { redirect } from "next/navigation";

export const dynamic = "force-dynamic";

const statusColors = {
  DRAFT: "secondary" as const,
  PUBLISHED: "default" as const,
  SUPERSEDED: "outline" as const,
};

export default async function AdminIssuesPage() {
  const issues = await listIssues();

  async function handleCreateIssue() {
    "use server";
    // Find the next Sunday
    const today = new Date();
    const dayOfWeek = today.getDay();
    const daysUntilSunday = dayOfWeek === 0 ? 0 : 7 - dayOfWeek;
    const nextSunday = new Date(today);
    nextSunday.setDate(today.getDate() + daysUntilSunday);
    const weekEndDate = format(nextSunday, "yyyy-MM-dd");

    const issue = await createIssue(weekEndDate);
    redirect(`/admin/issues/${issue.id}`);
  }

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <h1 className="text-2xl font-bold">Issues</h1>
        <form action={handleCreateIssue}>
          <Button type="submit">New Issue</Button>
        </form>
      </div>

      {issues.length === 0 ? (
        <Card>
          <CardContent className="flex items-center justify-center py-12">
            <p className="text-muted-foreground">No issues yet. Create your first issue to get started.</p>
          </CardContent>
        </Card>
      ) : (
        <div className="grid gap-4">
          {issues.map((issue) => (
            <Link key={issue.id} href={`/admin/issues/${issue.id}`}>
              <Card className="hover:bg-muted/50 transition-colors cursor-pointer">
                <CardHeader className="pb-2">
                  <div className="flex items-center justify-between">
                    <CardTitle className="text-lg">{issue.title}</CardTitle>
                    <Badge variant={statusColors[issue.status]}>
                      {issue.status}
                      {issue.revision > 1 && ` (rev ${issue.revision})`}
                    </Badge>
                  </div>
                </CardHeader>
                <CardContent>
                  <div className="flex items-center gap-4 text-sm text-muted-foreground">
                    <span>Week ending {format(issue.weekEnd, "MMM d, yyyy")}</span>
                    {issue.publishedAt && (
                      <span>Published {format(issue.publishedAt, "MMM d, yyyy 'at' h:mm a")}</span>
                    )}
                    <span>Updated {format(issue.updatedAt, "MMM d, yyyy 'at' h:mm a")}</span>
                  </div>
                </CardContent>
              </Card>
            </Link>
          ))}
        </div>
      )}
    </div>
  );
}
