"use client";

import { useState } from "react";
import { format, parseISO } from "date-fns";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { Badge } from "@/components/ui/badge";
import { SourceBadge } from "./source-badge";
import { ChevronRight } from "lucide-react";
import type { SnapshotAcquisition } from "@/types";

export function MaTable({ acquisitions }: { acquisitions: SnapshotAcquisition[] }) {
  const [expandedRow, setExpandedRow] = useState<string | null>(null);

  return (
    <Table>
      <TableHeader>
        <TableRow>
          <TableHead className="w-8"></TableHead>
          <TableHead>Acquirer</TableHead>
          <TableHead>Target</TableHead>
          <TableHead>Value</TableHead>
          <TableHead>Date</TableHead>
          <TableHead>Sources</TableHead>
        </TableRow>
      </TableHeader>
      <TableBody>
        {acquisitions.map((acq) => (
          <>
            <TableRow
              key={acq.id}
              className="cursor-pointer"
              onClick={() => setExpandedRow(expandedRow === acq.id ? null : acq.id)}
            >
              <TableCell>
                <ChevronRight className={`h-4 w-4 transition-transform ${expandedRow === acq.id ? "rotate-90" : ""}`} />
              </TableCell>
              <TableCell className="font-medium">{acq.acquirer}</TableCell>
              <TableCell>{acq.target}</TableCell>
              <TableCell>{acq.dealValue || "Undisclosed"}</TableCell>
              <TableCell className="text-sm">{format(parseISO(acq.date), "MMM d")}</TableCell>
              <TableCell>
                <div className="flex gap-1">
                  {acq.sources.map((s, i) => (
                    <SourceBadge key={i} source={s} />
                  ))}
                </div>
              </TableCell>
            </TableRow>
            {expandedRow === acq.id && (
              <TableRow key={`${acq.id}-expanded`}>
                <TableCell colSpan={6} className="bg-muted/50">
                  <div className="p-3 text-sm space-y-2">
                    {acq.rationaleTags.length > 0 && (
                      <div className="flex gap-1">
                        {acq.rationaleTags.map((t) => (
                          <Badge key={t} variant="secondary" className="text-xs">{t}</Badge>
                        ))}
                      </div>
                    )}
                    {acq.commentary && <p className="text-foreground/80">{acq.commentary}</p>}
                  </div>
                </TableCell>
              </TableRow>
            )}
          </>
        ))}
      </TableBody>
    </Table>
  );
}
