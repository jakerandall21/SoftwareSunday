import { notFound } from "next/navigation";
import { getSnapshot } from "@/lib/actions/snapshots";
import { IssuePageContent } from "@/components/issue/issue-page-content";
import Link from "next/link";

export const dynamic = "force-dynamic";

interface Props {
  params: Promise<{ slug: string; n: string }>;
}

export default async function RevisionPage({ params }: Props) {
  const { slug, n } = await params;
  const revision = parseInt(n);
  if (isNaN(revision)) notFound();

  const snapshot = await getSnapshot(slug, revision);
  if (!snapshot) notFound();

  return (
    <div>
      <div className="mb-6 p-3 rounded-lg bg-muted text-sm text-muted-foreground">
        Viewing revision {revision}.{" "}
        <Link href={`/issues/${slug}`} className="underline hover:text-foreground">
          View latest
        </Link>
      </div>
      <IssuePageContent data={snapshot} />
    </div>
  );
}
