import { notFound } from "next/navigation";
import { getSnapshot, getSnapshotRevisions } from "@/lib/actions/snapshots";
import { IssuePageContent } from "@/components/issue/issue-page-content";
import Link from "next/link";

export const dynamic = "force-dynamic";

interface Props {
  params: Promise<{ slug: string }>;
}

export default async function IssuePage({ params }: Props) {
  const { slug } = await params;
  const snapshot = await getSnapshot(slug);

  if (!snapshot) notFound();

  const revisions = await getSnapshotRevisions(slug);

  return (
    <div>
      <IssuePageContent data={snapshot} />

      {revisions.length > 1 && (
        <div className="mt-12 pt-6 border-t">
          <h3 className="text-sm font-semibold text-muted-foreground mb-2">Previous Revisions</h3>
          <div className="flex gap-2">
            {revisions.map((r) => (
              <Link
                key={r.revision}
                href={`/issues/${slug}/revisions/${r.revision}`}
                className="text-sm text-muted-foreground hover:text-foreground underline"
              >
                Rev {r.revision}
              </Link>
            ))}
          </div>
        </div>
      )}
    </div>
  );
}
