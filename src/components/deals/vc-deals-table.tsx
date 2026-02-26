"use client";

import { useState } from "react";
import { format, parseISO } from "date-fns";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { Badge } from "@/components/ui/badge";
import { SourceBadge } from "./source-badge";
import { ChevronRight } from "lucide-react";
import type { SnapshotVcDeal } from "@/types";

export function VcDealsTable({ deals }: { deals: SnapshotVcDeal[] }) {
  const [expandedRow, setExpandedRow] = useState<string | null>(null);

  return (
    <Table>
      <TableHeader>
        <TableRow>
          <TableHead className="w-8"></TableHead>
          <TableHead>Company</TableHead>
          <TableHead>Round</TableHead>
          <TableHead>Stage</TableHead>
          <TableHead>Investors</TableHead>
          <TableHead>Date</TableHead>
          <TableHead>Sources</TableHead>
        </TableRow>
      </TableHeader>
      <TableBody>
        {deals.map((deal) => (
          <>
            <TableRow
              key={deal.id}
              className="cursor-pointer"
              onClick={() => setExpandedRow(expandedRow === deal.id ? null : deal.id)}
            >
              <TableCell>
                <ChevronRight className={`h-4 w-4 transition-transform ${expandedRow === deal.id ? "rotate-90" : ""}`} />
              </TableCell>
              <TableCell className="font-medium">{deal.company}</TableCell>
              <TableCell>{deal.roundSize || "—"}</TableCell>
              <TableCell>
                {deal.stage && <Badge variant="outline" className="text-xs">{deal.stage.replace("_", " ")}</Badge>}
              </TableCell>
              <TableCell className="text-sm text-muted-foreground max-w-48 truncate">
                {deal.keyInvestors.join(", ") || "—"}
              </TableCell>
              <TableCell className="text-sm">{format(parseISO(deal.date), "MMM d")}</TableCell>
              <TableCell>
                <div className="flex gap-1">
                  {deal.sources.map((s, i) => (
                    <SourceBadge key={i} source={s} />
                  ))}
                </div>
              </TableCell>
            </TableRow>
            {expandedRow === deal.id && (
              <TableRow key={`${deal.id}-expanded`}>
                <TableCell colSpan={7} className="bg-muted/50">
                  <div className="p-3 text-sm space-y-2">
                    {deal.postMoneyValuation && (
                      <p><span className="text-muted-foreground">Post-money:</span> {deal.postMoneyValuation}</p>
                    )}
                    {deal.sectorTags.length > 0 && (
                      <div className="flex gap-1">
                        {deal.sectorTags.map((t) => (
                          <Badge key={t} variant="secondary" className="text-xs">{t}</Badge>
                        ))}
                      </div>
                    )}
                    {deal.commentary && <p className="text-foreground/80">{deal.commentary}</p>}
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
