"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { createTrendItem, updateTrendItem, deleteTrendItem } from "@/lib/actions/trends";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { Label } from "@/components/ui/label";
import { Badge } from "@/components/ui/badge";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogTrigger, DialogDescription } from "@/components/ui/dialog";
import { SourceInput, type SourceEntry } from "./source-input";
import { Plus, Pencil, Trash2 } from "lucide-react";
import type { TechTrendItem, Source } from "@/generated/prisma/client";

type TrendWithSources = TechTrendItem & { sources: Source[] };

const CATEGORIES = [
  { value: "MODEL_RELEASE", label: "Model Release" },
  { value: "PRODUCT_LAUNCH", label: "Product Launch" },
  { value: "RESEARCH", label: "Research" },
  { value: "INFRASTRUCTURE", label: "Infrastructure" },
  { value: "POLICY", label: "Policy" },
  { value: "PARTNERSHIP", label: "Partnership" },
  { value: "OTHER", label: "Other" },
];

interface FormState {
  title: string;
  org: string;
  category: string;
  commentary: string;
  knownUnknown: "KNOWN" | "UNKNOWN";
  sources: SourceEntry[];
}

const emptyForm: FormState = {
  title: "",
  org: "",
  category: "OTHER",
  commentary: "",
  knownUnknown: "KNOWN",
  sources: [{ url: "", label: "", quality: "SECONDARY" }],
};

function trendToForm(item: TrendWithSources): FormState {
  return {
    title: item.title,
    org: item.org,
    category: item.category,
    commentary: item.commentary,
    knownUnknown: item.knownUnknown,
    sources: item.sources.map((s) => ({
      url: s.url,
      label: s.label || "",
      quality: s.quality as SourceEntry["quality"],
    })),
  };
}

function formToInput(form: FormState) {
  return {
    title: form.title,
    org: form.org,
    category: form.category as "MODEL_RELEASE" | "PRODUCT_LAUNCH" | "RESEARCH" | "INFRASTRUCTURE" | "POLICY" | "PARTNERSHIP" | "OTHER",
    commentary: form.commentary,
    knownUnknown: form.knownUnknown,
    sortOrder: 0,
    sources: form.sources.filter((s) => s.url).map((s) => ({
      url: s.url,
      label: s.label || null,
      quality: s.quality,
    })),
  };
}

export function TrendsEditor({ issueId, items }: { issueId: string; items: TrendWithSources[] }) {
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

  function openEdit(item: TrendWithSources) {
    setEditingId(item.id);
    setForm(trendToForm(item));
    setDialogOpen(true);
  }

  async function handleSave() {
    setSaving(true);
    try {
      const input = formToInput(form);
      if (editingId) {
        await updateTrendItem(editingId, input);
      } else {
        await createTrendItem(issueId, input);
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
    if (!confirm("Delete this trend item?")) return;
    await deleteTrendItem(id);
    router.refresh();
  }

  return (
    <Card>
      <CardHeader className="flex flex-row items-center justify-between">
        <CardTitle>Tech Trends</CardTitle>
        <Dialog open={dialogOpen} onOpenChange={setDialogOpen}>
          <DialogTrigger asChild>
            <Button size="sm" onClick={openCreate}>
              <Plus className="h-4 w-4 mr-1" /> Add Trend
            </Button>
          </DialogTrigger>
          <DialogContent className="max-w-2xl max-h-[90vh] overflow-y-auto">
            <DialogHeader>
              <DialogTitle>{editingId ? "Edit Trend" : "New Trend"}</DialogTitle>
              <DialogDescription>
                {editingId ? "Update the trend item." : "Add a new tech trend item."}
              </DialogDescription>
            </DialogHeader>
            <div className="space-y-4 pt-4">
              <div className="space-y-2">
                <Label>Title *</Label>
                <Input value={form.title} onChange={(e) => setForm({ ...form, title: e.target.value })} />
              </div>
              <div className="grid grid-cols-2 gap-4">
                <div className="space-y-2">
                  <Label>Organization *</Label>
                  <Input value={form.org} onChange={(e) => setForm({ ...form, org: e.target.value })} placeholder="e.g. OpenAI, Google, Anthropic" />
                </div>
                <div className="space-y-2">
                  <Label>Category *</Label>
                  <Select value={form.category} onValueChange={(v) => setForm({ ...form, category: v })}>
                    <SelectTrigger><SelectValue /></SelectTrigger>
                    <SelectContent>
                      {CATEGORIES.map((c) => (
                        <SelectItem key={c.value} value={c.value}>{c.label}</SelectItem>
                      ))}
                    </SelectContent>
                  </Select>
                </div>
              </div>
              <div className="space-y-2">
                <Label>Commentary * (1-3 sentences)</Label>
                <Textarea value={form.commentary} onChange={(e) => setForm({ ...form, commentary: e.target.value })} rows={3} />
              </div>
              <div className="space-y-2">
                <Label>Known/Unknown</Label>
                <Select value={form.knownUnknown} onValueChange={(v) => setForm({ ...form, knownUnknown: v as "KNOWN" | "UNKNOWN" })}>
                  <SelectTrigger><SelectValue /></SelectTrigger>
                  <SelectContent>
                    <SelectItem value="KNOWN">Known</SelectItem>
                    <SelectItem value="UNKNOWN">Unknown</SelectItem>
                  </SelectContent>
                </Select>
              </div>
              <div className="space-y-2">
                <Label>Links * (1-3 required)</Label>
                <SourceInput sources={form.sources} onChange={(sources) => setForm({ ...form, sources })} maxSources={3} />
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
        {items.length === 0 ? (
          <p className="text-sm text-muted-foreground py-4 text-center">No tech trends yet.</p>
        ) : (
          <div className="space-y-2">
            {items.map((item) => (
              <div key={item.id} className="flex items-center justify-between border rounded-lg p-3">
                <div>
                  <div className="font-medium">{item.title}</div>
                  <div className="text-sm text-muted-foreground flex items-center gap-2">
                    <Badge variant="outline" className="text-xs">{item.org}</Badge>
                    <Badge variant="secondary" className="text-xs">{item.category.replace("_", " ")}</Badge>
                    {item.knownUnknown === "UNKNOWN" && <Badge variant="destructive" className="text-xs">Unknown</Badge>}
                    <span>{item.sources.length} link(s)</span>
                  </div>
                </div>
                <div className="flex items-center gap-1">
                  <Button variant="ghost" size="icon" onClick={() => openEdit(item)}>
                    <Pencil className="h-4 w-4" />
                  </Button>
                  <Button variant="ghost" size="icon" onClick={() => handleDelete(item.id)}>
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
