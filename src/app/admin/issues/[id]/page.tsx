import { notFound, redirect } from "next/navigation";
import { getIssue } from "@/lib/actions/issues";
import { IssueEditor } from "@/components/admin/issue-editor";

export const dynamic = "force-dynamic";

interface Props {
  params: Promise<{ id: string }>;
}

export default async function AdminIssueEditorPage({ params }: Props) {
  const { id } = await params;
  const issue = await getIssue(id);

  if (!issue) notFound();

  return <IssueEditor issue={issue} />;
}
