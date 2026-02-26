"use server";

import { prisma } from "@/lib/db";
import { format } from "date-fns";
import type {
  SnapshotData,
  SnapshotIssue,
  SnapshotMarketData,
  SnapshotDeals,
  SnapshotVcDeal,
  SnapshotAcquisition,
  SnapshotTrend,
  SnapshotSource,
  IndexDataPoint,
  SaasPerformance,
} from "@/types";
import type { ReturnWindow } from "@/generated/prisma/client";

// --- Validation ---

interface ValidationResult {
  errors: string[];
  warnings: string[];
  isValid: boolean;
}

export async function validateIssue(issueId: string): Promise<ValidationResult> {
  const issue = await prisma.issue.findUnique({
    where: { id: issueId },
    include: {
      vcDeals: { include: { sources: true } },
      acquisitions: { include: { sources: true } },
      trendItems: { include: { sources: true } },
    },
  });

  if (!issue) return { errors: ["Issue not found"], warnings: [], isValid: false };

  const errors: string[] = [];
  const warnings: string[] = [];

  // Check deals have sources
  for (const deal of issue.vcDeals) {
    if (deal.sources.length === 0) {
      errors.push(`VC deal "${deal.company}" has no source links`);
    }
  }

  // Check acquisitions have sources
  for (const acq of issue.acquisitions) {
    if (acq.sources.length === 0) {
      errors.push(`M&A "${acq.acquirer} / ${acq.target}" has no source links`);
    }
  }

  // Check trend items have 1-3 links
  for (const trend of issue.trendItems) {
    if (trend.sources.length === 0) {
      errors.push(`Trend "${trend.title}" has no links`);
    }
    if (trend.sources.length > 3) {
      errors.push(`Trend "${trend.title}" has more than 3 links`);
    }
  }

  // Warnings
  if (!issue.headline) warnings.push("Headline is empty");
  if (issue.keyTakeaways.length === 0) warnings.push("No key takeaways");
  if (!issue.introMarkets) warnings.push("Market Moves intro is empty");
  if (!issue.introDeals) warnings.push("Deal Download intro is empty");
  if (!issue.introTrends) warnings.push("Tech Trends intro is empty");

  // Word budget warnings
  if (issue.introMarkets && issue.introMarkets.split(/\s+/).length > 100) {
    warnings.push("Market Moves intro exceeds 100 words");
  }
  if (issue.introDeals && issue.introDeals.split(/\s+/).length > 100) {
    warnings.push("Deal Download intro exceeds 100 words");
  }
  if (issue.introTrends && issue.introTrends.split(/\s+/).length > 100) {
    warnings.push("Tech Trends intro exceeds 100 words");
  }

  return { errors, warnings, isValid: errors.length === 0 };
}

// --- Snapshot Builder ---

export async function buildSnapshotData(issueId: string): Promise<SnapshotData> {
  const issue = await prisma.issue.findUnique({
    where: { id: issueId },
    include: {
      vcDeals: { include: { sources: true }, orderBy: { sortOrder: "asc" } },
      acquisitions: { include: { sources: true }, orderBy: { sortOrder: "asc" } },
      trendItems: { include: { sources: true }, orderBy: { sortOrder: "asc" } },
    },
  });

  if (!issue) throw new Error("Issue not found");

  // Build market data
  const marketData = await buildMarketData();

  // Build issue metadata
  const snapshotIssue: SnapshotIssue = {
    slug: issue.slug,
    title: issue.title,
    revision: issue.revision,
    headline: issue.headline,
    keyTakeaways: issue.keyTakeaways,
    introMarkets: issue.introMarkets,
    introDeals: issue.introDeals,
    introTrends: issue.introTrends,
    weekStart: issue.weekStart.toISOString(),
    weekEnd: issue.weekEnd.toISOString(),
    publishedAt: new Date().toISOString(),
  };

  // Build deals
  const vcDeals: SnapshotVcDeal[] = issue.vcDeals.map((d) => ({
    id: d.id,
    type: "vc" as const,
    company: d.company,
    roundSize: d.roundSize,
    postMoneyValuation: d.postMoneyValuation,
    keyInvestors: d.keyInvestors,
    date: d.date.toISOString(),
    sectorTags: d.sectorTags,
    stage: d.stage,
    geo: d.geo,
    isTopDeal: d.isTopDeal,
    commentary: d.commentary,
    sources: d.sources.map(toSnapshotSource),
  }));

  const acquisitions: SnapshotAcquisition[] = issue.acquisitions.map((a) => ({
    id: a.id,
    type: "ma" as const,
    acquirer: a.acquirer,
    target: a.target,
    dealValue: a.dealValue,
    date: a.date.toISOString(),
    rationaleTags: a.rationaleTags,
    isTopDeal: a.isTopDeal,
    commentary: a.commentary,
    sources: a.sources.map(toSnapshotSource),
  }));

  const topDeals = [
    ...vcDeals.filter((d) => d.isTopDeal),
    ...acquisitions.filter((a) => a.isTopDeal),
  ].slice(0, 4);

  const deals: SnapshotDeals = { vcDeals, acquisitions, topDeals };

  // Build trends
  const trends: SnapshotTrend[] = issue.trendItems.map((t) => ({
    id: t.id,
    title: t.title,
    org: t.org,
    category: t.category,
    commentary: t.commentary,
    knownUnknown: t.knownUnknown,
    sources: t.sources.map(toSnapshotSource),
  }));

  return { issue: snapshotIssue, marketData, deals, trends };
}

function toSnapshotSource(s: { url: string; label: string | null; quality: string }): SnapshotSource {
  return {
    url: s.url,
    label: s.label,
    quality: s.quality as SnapshotSource["quality"],
  };
}

async function buildMarketData(): Promise<SnapshotMarketData> {
  // Get index comparison data (last year of daily closes for IGV, SPY, QQQ, DIA)
  const indices = ["IGV", "SPY", "QQQ", "DIA"];
  const oneYearAgo = new Date();
  oneYearAgo.setFullYear(oneYearAgo.getFullYear() - 1);

  const allPrices = await prisma.marketPrice.findMany({
    where: {
      symbol: { in: indices },
      date: { gte: oneYearAgo },
    },
    orderBy: { date: "asc" },
  });

  // Group by date
  const dateMap = new Map<string, IndexDataPoint>();
  for (const p of allPrices) {
    const dateKey = format(p.date, "yyyy-MM-dd");
    if (!dateMap.has(dateKey)) {
      dateMap.set(dateKey, { date: dateKey, IGV: null, SPY: null, QQQ: null, DIA: null });
    }
    const point = dateMap.get(dateKey)!;
    (point as unknown as Record<string, unknown>)[p.symbol] = p.close;
  }

  const indexComparison = Array.from(dateMap.values()).sort(
    (a, b) => a.date.localeCompare(b.date)
  );

  // Get SaaS top 10 performance
  const saasCompanies = await prisma.companyUniverse.findMany({
    where: { listType: "SAAS_TOP10", isActive: true },
  });

  const today = new Date();
  const topSaas: SaasPerformance[] = [];

  for (const company of saasCompanies) {
    const returns = await prisma.marketReturn.findMany({
      where: { symbol: company.symbol, asOfDate: today },
    });

    const returnMap: Record<ReturnWindow, number | null> = {
      YTD: null,
      ONE_YEAR: null,
      ONE_MONTH: null,
      ONE_WEEK: null,
    };

    for (const r of returns) {
      returnMap[r.window] = r.returnPct;
    }

    // Get sparkline data (last month)
    const sparklineFrom = new Date();
    sparklineFrom.setMonth(sparklineFrom.getMonth() - 1);

    const sparklinePrices = await prisma.marketPrice.findMany({
      where: {
        symbol: company.symbol,
        date: { gte: sparklineFrom },
      },
      orderBy: { date: "asc" },
      select: { close: true },
    });

    topSaas.push({
      symbol: company.symbol,
      name: company.name,
      returns: returnMap,
      sparklineData: sparklinePrices.map((p) => p.close),
    });
  }

  return { indexComparison, topSaas };
}

// --- Publish ---

export async function publishIssue(issueId: string) {
  const validation = await validateIssue(issueId);
  if (!validation.isValid) {
    throw new Error(`Cannot publish: ${validation.errors.join(", ")}`);
  }

  const issue = await prisma.issue.findUnique({ where: { id: issueId } });
  if (!issue) throw new Error("Issue not found");
  if (issue.status !== "DRAFT") throw new Error("Only drafts can be published");

  const snapshotData = await buildSnapshotData(issueId);

  // Supersede any existing published issue with same slug
  await prisma.issue.updateMany({
    where: {
      slug: issue.slug,
      status: "PUBLISHED",
      id: { not: issueId },
    },
    data: { status: "SUPERSEDED" },
  });

  // Create snapshot
  await prisma.issueSnapshot.create({
    data: {
      issueId,
      revision: issue.revision,
      snapshotJson: JSON.parse(JSON.stringify(snapshotData)),
    },
  });

  // Update issue status
  await prisma.issue.update({
    where: { id: issueId },
    data: { status: "PUBLISHED", publishedAt: new Date() },
  });

  return snapshotData;
}

// --- Snapshot Retrieval ---

export async function getSnapshot(slug: string, revision?: number) {
  const where = revision
    ? { issue: { slug }, revision }
    : { issue: { slug } };

  const snapshot = await prisma.issueSnapshot.findFirst({
    where,
    orderBy: { revision: "desc" },
  });

  if (!snapshot) return null;
  return snapshot.snapshotJson as unknown as SnapshotData;
}

export async function getSnapshotRevisions(slug: string) {
  return prisma.issueSnapshot.findMany({
    where: { issue: { slug } },
    orderBy: { revision: "desc" },
    select: { revision: true, publishedAt: true },
  });
}
