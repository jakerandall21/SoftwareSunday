interface AVDataPoint {
  date: Date;
  close: number;
}

const AV_BASE = "https://www.alphavantage.co/query";

export async function fetchAlphaVantageData(
  symbol: string
): Promise<AVDataPoint[]> {
  const apiKey = process.env.ALPHA_VANTAGE_API_KEY;
  if (!apiKey) {
    throw new Error("ALPHA_VANTAGE_API_KEY is not set");
  }

  const url = `${AV_BASE}?function=TIME_SERIES_DAILY&symbol=${symbol}&outputsize=full&apikey=${apiKey}`;

  const response = await fetch(url);
  if (!response.ok) {
    throw new Error(`Alpha Vantage fetch failed for ${symbol}: ${response.status}`);
  }

  const data = await response.json();

  if (data["Error Message"]) {
    throw new Error(`Alpha Vantage error: ${data["Error Message"]}`);
  }

  if (data["Note"]) {
    throw new Error("Alpha Vantage rate limit reached");
  }

  const timeSeries = data["Time Series (Daily)"];
  if (!timeSeries) {
    throw new Error(`No time series data for ${symbol}`);
  }

  const results: AVDataPoint[] = [];

  for (const [dateStr, values] of Object.entries(timeSeries)) {
    const close = parseFloat((values as Record<string, string>)["4. close"]);
    if (!isNaN(close)) {
      results.push({ date: new Date(dateStr), close });
    }
  }

  return results.sort((a, b) => a.date.getTime() - b.date.getTime());
}
