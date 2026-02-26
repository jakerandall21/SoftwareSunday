"use client";

import { useState, useMemo } from "react";
import {
  LineChart,
  Line,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  Legend,
  ResponsiveContainer,
} from "recharts";
import { WindowSelector, type TimeWindow } from "./window-selector";
import { Card, CardContent } from "@/components/ui/card";
import type { IndexDataPoint } from "@/types";
import { subDays, subMonths, subYears, startOfYear, parseISO } from "date-fns";

const LINE_COLORS: Record<string, string> = {
  IGV: "#3b82f6",
  SPY: "#22c55e",
  QQQ: "#a855f7",
  DIA: "#f59e0b",
};

const SYMBOLS = ["IGV", "SPY", "QQQ", "DIA"];

function getWindowStart(window: TimeWindow): Date {
  const now = new Date();
  switch (window) {
    case "1W": return subDays(now, 7);
    case "1M": return subMonths(now, 1);
    case "YTD": return startOfYear(now);
    case "1Y": return subYears(now, 1);
  }
}

export function IndexComparisonChart({ data }: { data: IndexDataPoint[] }) {
  const [window, setWindow] = useState<TimeWindow>("1M");
  const [hiddenSeries, setHiddenSeries] = useState<Set<string>>(new Set());

  const filteredData = useMemo(() => {
    const start = getWindowStart(window);
    return data.filter((d) => parseISO(d.date) >= start);
  }, [data, window]);

  // Normalize data to percentage change from first point
  const normalizedData = useMemo(() => {
    if (filteredData.length === 0) return [];

    const first = filteredData[0];
    return filteredData.map((d) => {
      const point: Record<string, unknown> = { date: d.date };
      for (const sym of SYMBOLS) {
        const val = d[sym as keyof IndexDataPoint] as number | null;
        const base = first[sym as keyof IndexDataPoint] as number | null;
        if (val != null && base != null && base !== 0) {
          point[sym] = ((val - base) / base) * 100;
        }
      }
      return point;
    });
  }, [filteredData]);

  function toggleSeries(symbol: string) {
    setHiddenSeries((prev) => {
      const next = new Set(prev);
      if (next.has(symbol)) next.delete(symbol);
      else next.add(symbol);
      return next;
    });
  }

  if (data.length === 0) {
    return (
      <Card>
        <CardContent className="py-12 text-center text-muted-foreground">
          No market data available. Refresh market data from the Markets tab.
        </CardContent>
      </Card>
    );
  }

  return (
    <Card>
      <CardContent className="pt-6">
        <div className="flex items-center justify-between mb-4">
          <div className="flex gap-2">
            {SYMBOLS.map((sym) => (
              <button
                key={sym}
                onClick={() => toggleSeries(sym)}
                className={`text-xs font-medium px-2 py-1 rounded ${
                  hiddenSeries.has(sym) ? "opacity-30" : ""
                }`}
                style={{ color: LINE_COLORS[sym] }}
              >
                {sym}
              </button>
            ))}
          </div>
          <WindowSelector selected={window} onChange={setWindow} />
        </div>

        <div className="h-72">
          <ResponsiveContainer width="100%" height="100%">
            <LineChart data={normalizedData}>
              <CartesianGrid strokeDasharray="3 3" className="opacity-30" />
              <XAxis
                dataKey="date"
                tick={{ fontSize: 11 }}
                tickFormatter={(v) => {
                  const d = parseISO(v);
                  return `${d.getMonth() + 1}/${d.getDate()}`;
                }}
                interval="preserveStartEnd"
              />
              <YAxis
                tick={{ fontSize: 11 }}
                tickFormatter={(v) => `${v > 0 ? "+" : ""}${v.toFixed(1)}%`}
              />
              <Tooltip
                labelFormatter={(v) => String(v)}
                formatter={(value, name) => {
                  const num = Number(value);
                  if (isNaN(num)) return ["N/A", name];
                  return [`${num > 0 ? "+" : ""}${num.toFixed(2)}%`, name];
                }}
              />
              <Legend />
              {SYMBOLS.filter((s) => !hiddenSeries.has(s)).map((sym) => (
                <Line
                  key={sym}
                  type="monotone"
                  dataKey={sym}
                  stroke={LINE_COLORS[sym]}
                  strokeWidth={2}
                  dot={false}
                  connectNulls
                />
              ))}
            </LineChart>
          </ResponsiveContainer>
        </div>
      </CardContent>
    </Card>
  );
}
