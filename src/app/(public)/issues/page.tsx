import Link from "next/link";
import { format } from "date-fns";
import { prisma } from "@/lib/db";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";

export const dynamic = "force-dynamic";

export default async function ArchivePage() {
  const issues = await prisma.issue.findMany({
    where: { status: "PUBLISHED" },
    orderBy: [{ weekEnd: "desc" }, { revision: "desc" }],
    distinct: ["slug"],
    select: {
      slug: true,
      title: true,
      headline: true,
      weekEnd: true,
      publishedAt: true,
      revision: true,
    },
  });

  return (
    <div className="space-y-6">
      <h1 className="text-2xl font-bold">Archive</h1>

      {issues.length === 0 ? (
        <p className="text-muted-foreground">No published issues yet.</p>
      ) : (
        <div className="grid gap-4">
          {issues.map((issue) => (
            <Link key={issue.slug} href={`/issues/${issue.slug}`}>
              <Card className="hover:bg-muted/50 transition-colors cursor-pointer">
                <CardHeader className="pb-2">
                  <CardTitle className="text-lg">{issue.title}</CardTitle>
                </CardHeader>
                <CardContent>
                  {issue.headline && (
                    <p className="text-sm text-foreground/80 mb-2">{issue.headline}</p>
                  )}
                  <p className="text-xs text-muted-foreground">
                    Week ending {format(issue.weekEnd, "MMM d, yyyy")}
                    {issue.publishedAt && ` · Published ${format(issue.publishedAt, "MMM d, yyyy")}`}
                    {issue.revision > 1 && ` · Revision ${issue.revision}`}
                  </p>
                </CardContent>
              </Card>
            </Link>
          ))}
        </div>
      )}
    </div>
  );
}
