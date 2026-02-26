"use client";

import { useState } from "react";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card";
import { RefreshCw } from "lucide-react";

export function MarketStatus() {
  const [refreshing, setRefreshing] = useState(false);
  const [result, setResult] = useState<{
    summary?: { succeeded: number; failed: number; total: number };
    error?: string;
  } | null>(null);

  async function handleRefresh() {
    setRefreshing(true);
    setResult(null);

    try {
      const res = await fetch("/api/cron/market-refresh");
      const data = await res.json();

      if (res.ok) {
        setResult({ summary: data.summary });
      } else {
        setResult({ error: data.error || "Refresh failed" });
      }
    } catch {
      setResult({ error: "Network error" });
    } finally {
      setRefreshing(false);
    }
  }

  return (
    <Card>
      <CardHeader>
        <CardTitle>Market Data</CardTitle>
        <CardDescription>
          Market data is fetched from Stooq (primary) with Alpha Vantage fallback.
          Data includes 4 index ETFs (IGV, SPY, QQQ, DIA) and 10 SaaS tickers.
        </CardDescription>
      </CardHeader>
      <CardContent className="space-y-4">
        <Button onClick={handleRefresh} disabled={refreshing}>
          <RefreshCw className={`h-4 w-4 mr-2 ${refreshing ? "animate-spin" : ""}`} />
          {refreshing ? "Refreshing..." : "Refresh Market Data"}
        </Button>

        {result?.summary && (
          <div className="rounded-lg border p-4 text-sm">
            <p className="font-medium">Refresh complete</p>
            <p className="text-muted-foreground">
              {result.summary.succeeded}/{result.summary.total} symbols refreshed successfully
              {result.summary.failed > 0 && ` (${result.summary.failed} failed)`}
            </p>
          </div>
        )}

        {result?.error && (
          <div className="rounded-lg border border-destructive p-4 text-sm text-destructive">
            {result.error}
          </div>
        )}

        <div className="text-sm text-muted-foreground space-y-1">
          <p>Index ETFs: IGV, SPY, QQQ, DIA</p>
          <p>SaaS Top 10: CRM, NOW, ADBE, INTU, SNOW, PANW, CRWD, DDOG, ZS, MDB</p>
          <p>Returns calculated for: 1W, 1M, YTD, 1Y</p>
        </div>
      </CardContent>
    </Card>
  );
}
