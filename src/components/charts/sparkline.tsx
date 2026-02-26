"use client";

import { LineChart, Line, ResponsiveContainer } from "recharts";

export function Sparkline({ data, color = "var(--chart-1)" }: { data: number[]; color?: string }) {
  if (data.length < 2) return <span className="text-muted-foreground text-xs">N/A</span>;

  const chartData = data.map((value, index) => ({ index, value }));
  const isPositive = data[data.length - 1] >= data[0];

  return (
    <div className="w-20 h-8">
      <ResponsiveContainer width="100%" height="100%">
        <LineChart data={chartData}>
          <Line
            type="monotone"
            dataKey="value"
            stroke={isPositive ? "#22c55e" : "#ef4444"}
            strokeWidth={1.5}
            dot={false}
          />
        </LineChart>
      </ResponsiveContainer>
    </div>
  );
}
