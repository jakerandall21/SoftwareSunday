"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { createVcDeal, updateVcDeal, deleteVcDeal } from "@/lib/actions/deals";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { Label } from "@/components/ui/label";
import { Badge } from "@/components/ui/badge";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogTrigger, DialogDescription } from "@/components/ui/dialog";
import { SourceInput, type SourceEntry } from "./source-input";
import { Plus, Pencil, Trash2, Star } from "lucide-react";
import type { VcDeal, Source } from "@/generated/prisma/client";

type DealWithSources = VcDeal & { sources: Source[] };

const STAGES = [
  { value: "SEED", label: "Seed" },
  { value: "SERIES_A", label: "Series A" },
  { value: "SERIES_B", label: "Series B" },
  { value: "SERIES_C", label: "Series C" },
  { value: "LATE_STAGE", label: "Late Stage" },
  { value: "GROWTH", label: "Growth" },
];

interface FormState {
  company: string;
  roundSize: string;
  postMoneyValuation: string;
  keyInvestors: string;
  date: string;
  sectorTags: string;
  stage: string;
  geo: string;
  isTopDeal: boolean;
  commentary: string;
  sources: SourceEntry[];
}

const emptyForm: FormState = {
  company: "",
  roundSize: "",
  postMoneyValuation: "",
  keyInvestors: "",
  date: new Date().toISOString().split("T")[0],
  sectorTags: "",
  stage: "",
  geo: "",
  isTopDeal: false,
  commentary: "",
  sources: [{ url: "", label: "", quality: "SECONDARY" }],
};

function dealToForm(deal: DealWithSources): FormState {
  return {
    company: deal.company,
    roundSize: deal.roundSize || "",
    postMoneyValuation: deal.postMoneyValuation || "",
    keyInvestors: deal.keyInvestors.join(", "),
    date: deal.date.toISOString().split("T")[0],
    sectorTags: deal.sectorTags.join(", "),
    stage: deal.stage || "",
    geo: deal.geo || "",
    isTopDeal: deal.isTopDeal,
    commentary: deal.commentary || "",
    sources: deal.sources.map((s) => ({
      url: s.url,
      label: s.label || "",
      quality: s.quality as SourceEntry["quality"],
    })),
  };
}

function formToInput(form: FormState) {
  return {
    company: form.company,
    roundSize: form.roundSize || null,
    postMoneyValuation: form.postMoneyValuation || null,
    keyInvestors: form.keyInvestors.split(",").map((s) => s.trim()).filter(Boolean),
    date: form.date,
    sectorTags: form.sectorTags.split(",").map((s) => s.trim()).filter(Boolean),
    stage: (form.stage || null) as "SEED" | "SERIES_A" | "SERIES_B" | "SERIES_C" | "LATE_STAGE" | "GROWTH" | null,
    geo: form.geo || null,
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

export function DealsEditor({ issueId, deals }: { issueId: string; deals: DealWithSources[] }) {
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

  function openEdit(deal: DealWithSources) {
    setEditingId(deal.id);
    setForm(dealToForm(deal));
    setDialogOpen(true);
  }

  async function handleSave() {
    setSaving(true);
    try {
      const input = formToInput(form);
      if (editingId) {
        await updateVcDeal(editingId, input);
      } else {
        await createVcDeal(issueId, input);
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
    if (!confirm("Delete this deal?")) return;
    await deleteVcDeal(id);
    router.refresh();
  }

  return (
    <Card>
      <CardHeader className="flex flex-row items-center justify-between">
        <CardTitle>VC Deals</CardTitle>
        <Dialog open={dialogOpen} onOpenChange={setDialogOpen}>
          <DialogTrigger asChild>
            <Button size="sm" onClick={openCreate}>
              <Plus className="h-4 w-4 mr-1" /> Add Deal
            </Button>
          </DialogTrigger>
          <DialogContent className="max-w-2xl max-h-[90vh] overflow-y-auto">
            <DialogHeader>
              <DialogTitle>{editingId ? "Edit VC Deal" : "New VC Deal"}</DialogTitle>
              <DialogDescription>
                {editingId ? "Update the deal details below." : "Add a new venture capital deal."}
              </DialogDescription>
            </DialogHeader>
            <div className="space-y-4 pt-4">
              <div className="grid grid-cols-2 gap-4">
                <div className="space-y-2">
                  <Label>Company *</Label>
                  <Input value={form.company} onChange={(e) => setForm({ ...form, company: e.target.value })} />
                </div>
                <div className="space-y-2">
                  <Label>Date *</Label>
                  <Input type="date" value={form.date} onChange={(e) => setForm({ ...form, date: e.target.value })} />
                </div>
              </div>
              <div className="grid grid-cols-2 gap-4">
                <div className="space-y-2">
                  <Label>Round Size</Label>
                  <Input value={form.roundSize} onChange={(e) => setForm({ ...form, roundSize: e.target.value })} placeholder="e.g. $100M" />
                </div>
                <div className="space-y-2">
                  <Label>Post-Money Valuation</Label>
                  <Input value={form.postMoneyValuation} onChange={(e) => setForm({ ...form, postMoneyValuation: e.target.value })} placeholder="e.g. $1B" />
                </div>
              </div>
              <div className="grid grid-cols-2 gap-4">
                <div className="space-y-2">
                  <Label>Stage</Label>
                  <Select value={form.stage} onValueChange={(v) => setForm({ ...form, stage: v })}>
                    <SelectTrigger><SelectValue placeholder="Select stage" /></SelectTrigger>
                    <SelectContent>
                      {STAGES.map((s) => (
                        <SelectItem key={s.value} value={s.value}>{s.label}</SelectItem>
                      ))}
                    </SelectContent>
                  </Select>
                </div>
                <div className="space-y-2">
                  <Label>Geography</Label>
                  <Input value={form.geo} onChange={(e) => setForm({ ...form, geo: e.target.value })} placeholder="e.g. US" />
                </div>
              </div>
              <div className="space-y-2">
                <Label>Key Investors (comma-separated)</Label>
                <Input value={form.keyInvestors} onChange={(e) => setForm({ ...form, keyInvestors: e.target.value })} placeholder="Sequoia, a16z, Tiger Global" />
              </div>
              <div className="space-y-2">
                <Label>Sector Tags (comma-separated)</Label>
                <Input value={form.sectorTags} onChange={(e) => setForm({ ...form, sectorTags: e.target.value })} placeholder="AI, Enterprise, SaaS" />
              </div>
              <div className="space-y-2">
                <Label>Commentary</Label>
                <Textarea value={form.commentary} onChange={(e) => setForm({ ...form, commentary: e.target.value })} rows={3} />
              </div>
              <div className="flex items-center gap-2">
                <input
                  type="checkbox"
                  id="isTopDeal"
                  checked={form.isTopDeal}
                  onChange={(e) => setForm({ ...form, isTopDeal: e.target.checked })}
                />
                <Label htmlFor="isTopDeal">Top Deal (featured card)</Label>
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
        {deals.length === 0 ? (
          <p className="text-sm text-muted-foreground py-4 text-center">No VC deals yet.</p>
        ) : (
          <div className="space-y-2">
            {deals.map((deal) => (
              <div key={deal.id} className="flex items-center justify-between border rounded-lg p-3">
                <div className="flex items-center gap-3">
                  {deal.isTopDeal && <Star className="h-4 w-4 text-yellow-500 fill-yellow-500" />}
                  <div>
                    <div className="font-medium">{deal.company}</div>
                    <div className="text-sm text-muted-foreground flex items-center gap-2">
                      {deal.roundSize && <span>{deal.roundSize}</span>}
                      {deal.stage && <Badge variant="outline" className="text-xs">{deal.stage.replace("_", " ")}</Badge>}
                      {deal.sectorTags.map((t) => (
                        <Badge key={t} variant="secondary" className="text-xs">{t}</Badge>
                      ))}
                      <span>{deal.sources.length} source(s)</span>
                    </div>
                  </div>
                </div>
                <div className="flex items-center gap-1">
                  <Button variant="ghost" size="icon" onClick={() => openEdit(deal)}>
                    <Pencil className="h-4 w-4" />
                  </Button>
                  <Button variant="ghost" size="icon" onClick={() => handleDelete(deal.id)}>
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
