import { format } from "date-fns";

interface StooqDataPoint {
  date: Date;
  close: number;
}

const STOOQ_BASE = "https://stooq.com/q/d/l/";

function toStooqSymbol(symbol: string): string {
  return `${symbol.toLowerCase()}.us`;
}

function delay(ms: number): Promise<void> {
  return new Promise((resolve) => setTimeout(resolve, ms));
}

export async function fetchStooqData(
  symbol: string,
  dateFrom: Date,
  dateTo: Date
): Promise<StooqDataPoint[]> {
  const stooqSymbol = toStooqSymbol(symbol);
  const d1 = format(dateFrom, "yyyyMMdd");
  const d2 = format(dateTo, "yyyyMMdd");

  const url = `${STOOQ_BASE}?s=${stooqSymbol}&d1=${d1}&d2=${d2}&i=d`;

  const response = await fetch(url, {
    headers: {
      "User-Agent": "SoftwareSunday/1.0",
    },
  });

  if (!response.ok) {
    throw new Error(`Stooq fetch failed for ${symbol}: ${response.status}`);
  }

  const csv = await response.text();
  return parseStooqCsv(csv);
}

function parseStooqCsv(csv: string): StooqDataPoint[] {
  const lines = csv.trim().split("\n");
  if (lines.length < 2) return [];

  // Headers: Date,Open,High,Low,Close,Volume
  const header = lines[0].toLowerCase();
  if (!header.includes("date") || !header.includes("close")) {
    return [];
  }

  const headers = header.split(",");
  const dateIdx = headers.indexOf("date");
  const closeIdx = headers.indexOf("close");

  const results: StooqDataPoint[] = [];

  for (let i = 1; i < lines.length; i++) {
    const cols = lines[i].split(",");
    if (cols.length <= Math.max(dateIdx, closeIdx)) continue;

    const dateStr = cols[dateIdx].trim();
    const closeStr = cols[closeIdx].trim();

    if (!dateStr || !closeStr || closeStr === "N/D") continue;

    const close = parseFloat(closeStr);
    if (isNaN(close)) continue;

    results.push({
      date: new Date(dateStr),
      close,
    });
  }

  return results.sort((a, b) => a.date.getTime() - b.date.getTime());
}

// Polite delay between requests
export const STOOQ_DELAY_MS = 1000;
export { delay };
