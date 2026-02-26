import { prisma } from "@/lib/db";
import { subDays, subMonths, subYears, startOfYear, format } from "date-fns";
import type { ReturnWindow } from "@/generated/prisma/client";

interface WindowConfig {
  window: ReturnWindow;
  getFromDate: (asOf: Date) => Date;
}

const WINDOW_CONFIGS: WindowConfig[] = [
  { window: "ONE_WEEK", getFromDate: (d) => subDays(d, 7) },
  { window: "ONE_MONTH", getFromDate: (d) => subMonths(d, 1) },
  { window: "YTD", getFromDate: (d) => subDays(startOfYear(d), 1) },
  { window: "ONE_YEAR", getFromDate: (d) => subYears(d, 1) },
];

async function findClosestPrice(
  symbol: string,
  targetDate: Date,
  daysRange: number = 5
): Promise<number | null> {
  // Find the closest trading day price within the range
  const fromDate = subDays(targetDate, daysRange);
  const toDate = targetDate;

  const price = await prisma.marketPrice.findFirst({
    where: {
      symbol,
      date: { gte: fromDate, lte: toDate },
    },
    orderBy: { date: "desc" },
  });

  return price?.close ?? null;
}

export async function computeReturns(symbol: string, asOfDate: Date) {
  // Get the latest available close as the "current" price
  const latestPrice = await findClosestPrice(symbol, asOfDate);
  if (latestPrice === null) return;

  for (const config of WINDOW_CONFIGS) {
    const fromDate = config.getFromDate(asOfDate);
    const basePrice = await findClosestPrice(symbol, fromDate);

    if (basePrice === null || basePrice === 0) continue;

    const returnPct = ((latestPrice - basePrice) / basePrice) * 100;

    await prisma.marketReturn.upsert({
      where: {
        symbol_window_asOfDate: {
          symbol,
          window: config.window,
          asOfDate,
        },
      },
      update: { returnPct },
      create: {
        symbol,
        window: config.window,
        returnPct,
        asOfDate,
      },
    });
  }
}

export async function getReturnsForSymbol(symbol: string, asOfDate: Date) {
  return prisma.marketReturn.findMany({
    where: { symbol, asOfDate },
  });
}

export async function getSparklineData(
  symbol: string,
  window: ReturnWindow
): Promise<number[]> {
  const now = new Date();
  const config = WINDOW_CONFIGS.find((c) => c.window === window);
  if (!config) return [];

  const fromDate = config.getFromDate(now);

  const prices = await prisma.marketPrice.findMany({
    where: {
      symbol,
      date: { gte: fromDate, lte: now },
    },
    orderBy: { date: "asc" },
    select: { close: true },
  });

  return prices.map((p) => p.close);
}
