import { prisma } from "@/lib/db";
import { fetchStooqData, STOOQ_DELAY_MS, delay } from "./stooq";
import { fetchAlphaVantageData } from "./alpha-vantage";
import { computeReturns } from "./returns";
import { subYears } from "date-fns";

interface PricePoint {
  date: Date;
  close: number;
}

export async function fetchMarketData(
  symbol: string,
  dateFrom: Date,
  dateTo: Date
): Promise<PricePoint[]> {
  try {
    return await fetchStooqData(symbol, dateFrom, dateTo);
  } catch (stooqError) {
    console.warn(`Stooq failed for ${symbol}, trying Alpha Vantage:`, stooqError);
    try {
      const avData = await fetchAlphaVantageData(symbol);
      return avData.filter(
        (d) => d.date >= dateFrom && d.date <= dateTo
      );
    } catch (avError) {
      console.error(`Both providers failed for ${symbol}:`, avError);
      throw new Error(`Failed to fetch market data for ${symbol}`);
    }
  }
}

export async function refreshSymbol(symbol: string, dateTo: Date = new Date()) {
  const dateFrom = subYears(dateTo, 2); // Fetch 2 years of data

  const data = await fetchMarketData(symbol, dateFrom, dateTo);

  // Upsert prices
  for (const point of data) {
    await prisma.marketPrice.upsert({
      where: {
        symbol_date: { symbol, date: point.date },
      },
      update: { close: point.close },
      create: { symbol, date: point.date, close: point.close },
    });
  }

  // Compute and store returns
  await computeReturns(symbol, dateTo);

  return data.length;
}

export async function refreshAllMarketData() {
  const companies = await prisma.companyUniverse.findMany({
    where: { isActive: true },
  });

  const results: { symbol: string; count: number; error?: string }[] = [];

  for (const company of companies) {
    try {
      const count = await refreshSymbol(company.symbol);
      results.push({ symbol: company.symbol, count });
    } catch (error) {
      results.push({
        symbol: company.symbol,
        count: 0,
        error: error instanceof Error ? error.message : "Unknown error",
      });
    }

    // Polite delay between requests
    await delay(STOOQ_DELAY_MS);
  }

  return results;
}
