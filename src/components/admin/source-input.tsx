"use client";

import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { X, Plus } from "lucide-react";

export interface SourceEntry {
  url: string;
  label: string;
  quality: "PRIMARY" | "REPUTABLE_SECONDARY" | "SECONDARY";
}

interface SourceInputProps {
  sources: SourceEntry[];
  onChange: (sources: SourceEntry[]) => void;
  maxSources?: number;
}

export function SourceInput({ sources, onChange, maxSources = 3 }: SourceInputProps) {
  function addSource() {
    if (sources.length >= maxSources) return;
    onChange([...sources, { url: "", label: "", quality: "SECONDARY" }]);
  }

  function removeSource(index: number) {
    onChange(sources.filter((_, i) => i !== index));
  }

  function updateSource(index: number, field: keyof SourceEntry, value: string) {
    const updated = [...sources];
    updated[index] = { ...updated[index], [field]: value };
    onChange(updated);
  }

  return (
    <div className="space-y-2">
      {sources.map((source, i) => (
        <div key={i} className="flex items-center gap-2">
          <Input
            placeholder="URL"
            value={source.url}
            onChange={(e) => updateSource(i, "url", e.target.value)}
            className="flex-1"
          />
          <Input
            placeholder="Label"
            value={source.label}
            onChange={(e) => updateSource(i, "label", e.target.value)}
            className="w-32"
          />
          <Select
            value={source.quality}
            onValueChange={(v) => updateSource(i, "quality", v)}
          >
            <SelectTrigger className="w-44">
              <SelectValue />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="PRIMARY">Primary</SelectItem>
              <SelectItem value="REPUTABLE_SECONDARY">Reputable Secondary</SelectItem>
              <SelectItem value="SECONDARY">Secondary</SelectItem>
            </SelectContent>
          </Select>
          <Button variant="ghost" size="icon" onClick={() => removeSource(i)}>
            <X className="h-4 w-4" />
          </Button>
        </div>
      ))}
      {sources.length < maxSources && (
        <Button variant="outline" size="sm" onClick={addSource}>
          <Plus className="h-4 w-4 mr-1" /> Add Source
        </Button>
      )}
    </div>
  );
}
