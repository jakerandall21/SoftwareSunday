"use client";

import { useState } from "react";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { Sparkline } from "./sparkline";
import { ChevronDown, ChevronUp, ChevronRight } from "lucide-react";
import type { SaasPerformance } from "@/types";
import type { ReturnWindow } from "@/generated/prisma/client";

type SortKey = "symbol" | ReturnWindow;

function formatReturn(val: number | null): string {
  if (val == null) return "N/A";
  return `${val > 0 ? "+" : ""}${val.toFixed(1)}%`;
}

function returnColor(val: number | null): string {
  if (val == null) return "text-muted-foreground";
  return val >= 0 ? "text-green-600" : "text-red-600";
}

export function SaasPerformanceTable({ data }: { data: SaasPerformance[] }) {
  const [sortKey, setSortKey] = useState<SortKey>("ONE_WEEK");
  const [sortDir, setSortDir] = useState<"asc" | "desc">("desc");
  const [expandedRow, setExpandedRow] = useState<string | null>(null);

  function handleSort(key: SortKey) {
    if (sortKey === key) {
      setSortDir(sortDir === "asc" ? "desc" : "asc");
    } else {
      setSortKey(key);
      setSortDir("desc");
    }
  }

  const sorted = [...data].sort((a, b) => {
    if (sortKey === "symbol") {
      return sortDir === "asc"
        ? a.symbol.localeCompare(b.symbol)
        : b.symbol.localeCompare(a.symbol);
    }
    const aVal = a.returns[sortKey] ?? -Infinity;
    const bVal = b.returns[sortKey] ?? -Infinity;
    return sortDir === "asc" ? aVal - bVal : bVal - aVal;
  });

  const SortIcon = ({ col }: { col: SortKey }) => {
    if (sortKey !== col) return null;
    return sortDir === "asc" ? <ChevronUp className="h-3 w-3 inline ml-1" /> : <ChevronDown className="h-3 w-3 inline ml-1" />;
  };

  if (data.length === 0) {
    return <p className="text-sm text-muted-foreground text-center py-4">No SaaS performance data available.</p>;
  }

  return (
    <Table>
      <TableHeader>
        <TableRow>
          <TableHead className="w-8"></TableHead>
          <TableHead className="cursor-pointer" onClick={() => handleSort("symbol")}>
            Ticker <SortIcon col="symbol" />
          </TableHead>
          <TableHead>Company</TableHead>
          <TableHead>Trend</TableHead>
          <TableHead className="cursor-pointer text-right" onClick={() => handleSort("ONE_WEEK")}>
            1W <SortIcon col="ONE_WEEK" />
          </TableHead>
          <TableHead className="cursor-pointer text-right" onClick={() => handleSort("ONE_MONTH")}>
            1M <SortIcon col="ONE_MONTH" />
          </TableHead>
          <TableHead className="cursor-pointer text-right" onClick={() => handleSort("YTD")}>
            YTD <SortIcon col="YTD" />
          </TableHead>
          <TableHead className="cursor-pointer text-right" onClick={() => handleSort("ONE_YEAR")}>
            1Y <SortIcon col="ONE_YEAR" />
          </TableHead>
        </TableRow>
      </TableHeader>
      <TableBody>
        {sorted.map((stock) => (
          <>
            <TableRow
              key={stock.symbol}
              className="cursor-pointer"
              onClick={() => setExpandedRow(expandedRow === stock.symbol ? null : stock.symbol)}
            >
              <TableCell>
                <ChevronRight
                  className={`h-4 w-4 transition-transform ${expandedRow === stock.symbol ? "rotate-90" : ""}`}
                />
              </TableCell>
              <TableCell className="font-mono font-medium">{stock.symbol}</TableCell>
              <TableCell className="text-muted-foreground">{stock.name}</TableCell>
              <TableCell><Sparkline data={stock.sparklineData} /></TableCell>
              <TableCell className={`text-right font-mono ${returnColor(stock.returns.ONE_WEEK)}`}>
                {formatReturn(stock.returns.ONE_WEEK)}
              </TableCell>
              <TableCell className={`text-right font-mono ${returnColor(stock.returns.ONE_MONTH)}`}>
                {formatReturn(stock.returns.ONE_MONTH)}
              </TableCell>
              <TableCell className={`text-right font-mono ${returnColor(stock.returns.YTD)}`}>
                {formatReturn(stock.returns.YTD)}
              </TableCell>
              <TableCell className={`text-right font-mono ${returnColor(stock.returns.ONE_YEAR)}`}>
                {formatReturn(stock.returns.ONE_YEAR)}
              </TableCell>
            </TableRow>
            {expandedRow === stock.symbol && (
              <TableRow key={`${stock.symbol}-expanded`}>
                <TableCell colSpan={8} className="bg-muted/50">
                  <div className="p-3 text-sm">
                    <p className="font-medium">{stock.name} ({stock.symbol})</p>
                    {stock.marketCap && <p className="text-muted-foreground">Market Cap: {stock.marketCap}</p>}
                    <div className="mt-2 grid grid-cols-4 gap-4 text-xs">
                      <div>
                        <span className="text-muted-foreground">1 Week</span>
                        <p className={`font-mono ${returnColor(stock.returns.ONE_WEEK)}`}>{formatReturn(stock.returns.ONE_WEEK)}</p>
                      </div>
                      <div>
                        <span className="text-muted-foreground">1 Month</span>
                        <p className={`font-mono ${returnColor(stock.returns.ONE_MONTH)}`}>{formatReturn(stock.returns.ONE_MONTH)}</p>
                      </div>
                      <div>
                        <span className="text-muted-foreground">YTD</span>
                        <p className={`font-mono ${returnColor(stock.returns.YTD)}`}>{formatReturn(stock.returns.YTD)}</p>
                      </div>
                      <div>
                        <span className="text-muted-foreground">1 Year</span>
                        <p className={`font-mono ${returnColor(stock.returns.ONE_YEAR)}`}>{formatReturn(stock.returns.ONE_YEAR)}</p>
                      </div>
                    </div>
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
