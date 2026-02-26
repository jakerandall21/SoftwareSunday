"use client";

import { useState, useEffect } from "react";
import { useRouter } from "next/navigation";
import { validateIssue, publishIssue } from "@/lib/actions/snapshots";
import { createRevision } from "@/lib/actions/issues";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { AlertCircle, CheckCircle2, AlertTriangle } from "lucide-react";
import type { Issue } from "@/generated/prisma/client";

export function PublishPanel({ issue }: { issue: Issue }) {
  const router = useRouter();
  const [validation, setValidation] = useState<{
    errors: string[];
    warnings: string[];
    isValid: boolean;
  } | null>(null);
  const [publishing, setPublishing] = useState(false);
  const [creatingRevision, setCreatingRevision] = useState(false);

  useEffect(() => {
    validateIssue(issue.id).then(setValidation);
  }, [issue.id]);

  async function handlePublish() {
    if (!confirm("Publish this issue? It will be live immediately.")) return;
    setPublishing(true);
    try {
      await publishIssue(issue.id);
      router.refresh();
    } catch (error) {
      alert(error instanceof Error ? error.message : "Failed to publish");
    } finally {
      setPublishing(false);
    }
  }

  async function handleCreateRevision() {
    setCreatingRevision(true);
    try {
      const newIssue = await createRevision(issue.id);
      router.push(`/admin/issues/${newIssue.id}`);
    } catch (error) {
      alert(error instanceof Error ? error.message : "Failed to create revision");
    } finally {
      setCreatingRevision(false);
    }
  }

  return (
    <div className="space-y-6">
      {/* Validation Results */}
      <Card>
        <CardHeader>
          <CardTitle>Validation</CardTitle>
        </CardHeader>
        <CardContent>
          {!validation ? (
            <p className="text-sm text-muted-foreground">Checking...</p>
          ) : (
            <div className="space-y-4">
              {validation.errors.length > 0 && (
                <div className="space-y-2">
                  <p className="text-sm font-medium text-destructive flex items-center gap-2">
                    <AlertCircle className="h-4 w-4" /> Errors (must fix to publish)
                  </p>
                  <ul className="text-sm text-destructive space-y-1 ml-6">
                    {validation.errors.map((e, i) => (
                      <li key={i}>{e}</li>
                    ))}
                  </ul>
                </div>
              )}
              {validation.warnings.length > 0 && (
                <div className="space-y-2">
                  <p className="text-sm font-medium text-yellow-600 flex items-center gap-2">
                    <AlertTriangle className="h-4 w-4" /> Warnings
                  </p>
                  <ul className="text-sm text-yellow-600 space-y-1 ml-6">
                    {validation.warnings.map((w, i) => (
                      <li key={i}>{w}</li>
                    ))}
                  </ul>
                </div>
              )}
              {validation.isValid && validation.warnings.length === 0 && (
                <p className="text-sm text-green-600 flex items-center gap-2">
                  <CheckCircle2 className="h-4 w-4" /> All validations passed
                </p>
              )}
            </div>
          )}
        </CardContent>
      </Card>

      {/* Actions */}
      <Card>
        <CardHeader>
          <CardTitle>Actions</CardTitle>
        </CardHeader>
        <CardContent className="space-y-4">
          {issue.status === "DRAFT" && (
            <Button
              onClick={handlePublish}
              disabled={publishing || !validation?.isValid}
              className="w-full"
            >
              {publishing ? "Publishing..." : "Publish Issue"}
            </Button>
          )}

          {issue.status === "PUBLISHED" && (
            <>
              <p className="text-sm text-muted-foreground">
                This issue is published and live. Create a revision to make changes.
              </p>
              <Button
                variant="outline"
                onClick={handleCreateRevision}
                disabled={creatingRevision}
                className="w-full"
              >
                {creatingRevision ? "Creating..." : "Create Revision"}
              </Button>
            </>
          )}

          {issue.status === "SUPERSEDED" && (
            <p className="text-sm text-muted-foreground">
              This revision has been superseded by a newer version.
            </p>
          )}
        </CardContent>
      </Card>
    </div>
  );
}
