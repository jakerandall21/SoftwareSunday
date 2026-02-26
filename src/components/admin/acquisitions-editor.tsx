"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { createAcquisition, updateAcquisition, deleteAcquisition } from "@/lib/actions/deals";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { Label } from "@/components/ui/label";
import { Badge } from "@/components/ui/badge";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogTrigger, DialogDescription } from "@/components/ui/dialog";
import { SourceInput, type SourceEntry } from "./source-input";
import { Plus, Pencil, Trash2, Star } from "lucide-react";
import type { Acquisition, Source } from "@/generated/prisma/client";

type AcqWithSources = Acquisition & { sources: Source[] };

interface FormState {
  acquirer: string;
  target: string;
  dealValue: string;
  date: string;
  rationaleTags: string;
  isTopDeal: boolean;
  commentary: string;
  sources: SourceEntry[];
}

const emptyForm: FormState = {
  acquirer: "",
  target: "",
  dealValue: "",
  date: new Date().toISOString().split("T")[0],
  rationaleTags: "",
  isTopDeal: false,
  commentary: "",
  sources: [{ url: "", label: "", quality: "SECONDARY" }],
};

function acqToForm(acq: AcqWithSources): FormState {
  return {
    acquirer: acq.acquirer,
    target: acq.target,
    dealValue: acq.dealValue || "",
    date: acq.date.toISOString().split("T")[0],
    rationaleTags: acq.rationaleTags.join(", "),
    isTopDeal: acq.isTopDeal,
    commentary: acq.commentary || "",
    sources: acq.sources.map((s) => ({
      url: s.url,
      label: s.label || "",
      quality: s.quality as SourceEntry["quality"],
    })),
  };
}

function formToInput(form: FormState) {
  return {
    acquirer: form.acquirer,
    target: form.target,
    dealValue: form.dealValue || null,
    date: form.date,
    rationaleTags: form.rationaleTags.split(",").map((s) => s.trim()).filter(Boolean),
    isTopDeal: form.isTopDeal,
    commentary: form.commentary || null,
    sortOrder: 0,
    sources: form.sources.filter((s) => s.url).map((s) => ({
      url: s.url,
      label: s.label || null,
      quality: s.quality,
    })),
  };
}

export function AcquisitionsEditor({ issueId, acquisitions }: { issueId: string; acquisitions: AcqWithSources[] }) {
  const router = useRouter();
  const [dialogOpen, setDialogOpen] = useState(false);
  const [editingId, setEditingId] = useState<string | null>(null);
  const [form, setForm] = useState<FormState>(emptyForm);
  const [saving, setSaving] = useState(false);

  function openCreate() {
    setEditingId(null);
    setForm(emptyForm);
    setDialogOpen(true);
  }

  function openEdit(acq: AcqWithSources) {
    setEditingId(acq.id);
    setForm(acqToForm(acq));
    setDialogOpen(true);
  }

  async function handleSave() {
    setSaving(true);
    try {
      const input = formToInput(form);
      if (editingId) {
        await updateAcquisition(editingId, input);
      } else {
        await createAcquisition(issueId, input);
      }
      setDialogOpen(false);
      router.refresh();
    } catch (error) {
      alert(error instanceof Error ? error.message : "Failed to save");
    } finally {
      setSaving(false);
    }
  }

  async function handleDelete(id: string) {
    if (!confirm("Delete this acquisition?")) return;
    await deleteAcquisition(id);
    router.refresh();
  }

  return (
    <Card>
      <CardHeader className="flex flex-row items-center justify-between">
        <CardTitle>M&A</CardTitle>
        <Dialog open={dialogOpen} onOpenChange={setDialogOpen}>
          <DialogTrigger asChild>
            <Button size="sm" onClick={openCreate}>
              <Plus className="h-4 w-4 mr-1" /> Add Acquisition
            </Button>
          </DialogTrigger>
          <DialogContent className="max-w-2xl max-h-[90vh] overflow-y-auto">
            <DialogHeader>
              <DialogTitle>{editingId ? "Edit Acquisition" : "New Acquisition"}</DialogTitle>
              <DialogDescription>
                {editingId ? "Update the acquisition details." : "Add a new M&A deal."}
              </DialogDescription>
            </DialogHeader>
            <div className="space-y-4 pt-4">
              <div className="grid grid-cols-2 gap-4">
                <div className="space-y-2">
                  <Label>Acquirer *</Label>
                  <Input value={form.acquirer} onChange={(e) => setForm({ ...form, acquirer: e.target.value })} />
                </div>
                <div className="space-y-2">
                  <Label>Target *</Label>
                  <Input value={form.target} onChange={(e) => setForm({ ...form, target: e.target.value })} />
                </div>
              </div>
              <div className="grid grid-cols-2 gap-4">
                <div className="space-y-2">
                  <Label>Deal Value</Label>
                  <Input value={form.dealValue} onChange={(e) => setForm({ ...form, dealValue: e.target.value })} placeholder="e.g. $2.5B" />
                </div>
                <div className="space-y-2">
                  <Label>Date *</Label>
                  <Input type="date" value={form.date} onChange={(e) => setForm({ ...form, date: e.target.value })} />
                </div>
              </div>
              <div className="space-y-2">
                <Label>Rationale Tags (comma-separated)</Label>
                <Input value={form.rationaleTags} onChange={(e) => setForm({ ...form, rationaleTags: e.target.value })} placeholder="Talent, Market Share, Technology" />
              </div>
              <div className="space-y-2">
                <Label>Commentary</Label>
                <Textarea value={form.commentary} onChange={(e) => setForm({ ...form, commentary: e.target.value })} rows={3} />
              </div>
              <div className="flex items-center gap-2">
                <input type="checkbox" id="isTopDealAcq" checked={form.isTopDeal} onChange={(e) => setForm({ ...form, isTopDeal: e.target.checked })} />
                <Label htmlFor="isTopDealAcq">Top Deal (featured card)</Label>
              </div>
              <div className="space-y-2">
                <Label>Sources *</Label>
                <SourceInput sources={form.sources} onChange={(sources) => setForm({ ...form, sources })} />
              </div>
              <div className="flex justify-end gap-2">
                <Button variant="outline" onClick={() => setDialogOpen(false)}>Cancel</Button>
                <Button onClick={handleSave} disabled={saving}>{saving ? "Saving..." : "Save"}</Button>
              </div>
            </div>
          </DialogContent>
        </Dialog>
      </CardHeader>
      <CardContent>
        {acquisitions.length === 0 ? (
          <p className="text-sm text-muted-foreground py-4 text-center">No M&A items yet.</p>
        ) : (
          <div className="space-y-2">
            {acquisitions.map((acq) => (
              <div key={acq.id} className="flex items-center justify-between border rounded-lg p-3">
                <div className="flex items-center gap-3">
                  {acq.isTopDeal && <Star className="h-4 w-4 text-yellow-500 fill-yellow-500" />}
                  <div>
                    <div className="font-medium">{acq.acquirer} → {acq.target}</div>
                    <div className="text-sm text-muted-foreground flex items-center gap-2">
                      {acq.dealValue && <span>{acq.dealValue}</span>}
                      {acq.rationaleTags.map((t) => (
                        <Badge key={t} variant="secondary" className="text-xs">{t}</Badge>
                      ))}
                      <span>{acq.sources.length} source(s)</span>
                    </div>
                  </div>
                </div>
                <div className="flex items-center gap-1">
                  <Button variant="ghost" size="icon" onClick={() => openEdit(acq)}>
                    <Pencil className="h-4 w-4" />
                  </Button>
                  <Button variant="ghost" size="icon" onClick={() => handleDelete(acq.id)}>
                    <Trash2 className="h-4 w-4" />
                  </Button>
                </div>
              </div>
            ))}
          </div>
        )}
      </CardContent>
    </Card>
  );
}
