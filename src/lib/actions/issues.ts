"use server";

import { prisma } from "@/lib/db";
import { format, startOfWeek, endOfWeek, parseISO } from "date-fns";
import type { UpdateIssueInput } from "@/lib/validations";

export async function createIssue(weekEndDateStr: string) {
  const weekEnd = parseISO(weekEndDateStr);
  const weekStart = startOfWeek(weekEnd, { weekStartsOn: 1 }); // Monday
  const slug = format(weekEnd, "yyyy-MM-dd");

  // Check if issue already exists for this week
  const existing = await prisma.issue.findFirst({
    where: { slug, status: "DRAFT" },
  });
  if (existing) return existing;

  return prisma.issue.create({
    data: {
      slug,
      title: `Software Sunday — ${format(weekEnd, "MMMM d, yyyy")}`,
      weekStart,
      weekEnd,
    },
  });
}

export async function updateIssue(id: string, data: UpdateIssueInput) {
  return prisma.issue.update({
    where: { id },
    data: {
      ...(data.title !== undefined && { title: data.title }),
      ...(data.headline !== undefined && { headline: data.headline }),
      ...(data.keyTakeaways !== undefined && { keyTakeaways: data.keyTakeaways }),
      ...(data.introMarkets !== undefined && { introMarkets: data.introMarkets }),
      ...(data.introDeals !== undefined && { introDeals: data.introDeals }),
      ...(data.introTrends !== undefined && { introTrends: data.introTrends }),
    },
  });
}

export async function getIssue(id: string) {
  return prisma.issue.findUnique({
    where: { id },
    include: {
      vcDeals: { include: { sources: true }, orderBy: { sortOrder: "asc" } },
      acquisitions: { include: { sources: true }, orderBy: { sortOrder: "asc" } },
      trendItems: { include: { sources: true }, orderBy: { sortOrder: "asc" } },
      snapshots: { orderBy: { revision: "desc" }, take: 1 },
    },
  });
}

export async function getIssueBySlug(slug: string) {
  return prisma.issue.findFirst({
    where: { slug, status: { in: ["PUBLISHED", "DRAFT"] } },
    orderBy: { revision: "desc" },
  });
}

export async function listIssues() {
  return prisma.issue.findMany({
    orderBy: [{ weekEnd: "desc" }, { revision: "desc" }],
    select: {
      id: true,
      slug: true,
      title: true,
      status: true,
      revision: true,
      weekEnd: true,
      publishedAt: true,
      updatedAt: true,
    },
  });
}

export async function getLatestPublishedIssue() {
  return prisma.issue.findFirst({
    where: { status: "PUBLISHED" },
    orderBy: [{ weekEnd: "desc" }, { revision: "desc" }],
  });
}

export async function createRevision(issueId: string) {
  const original = await prisma.issue.findUnique({
    where: { id: issueId },
    include: {
      vcDeals: { include: { sources: true } },
      acquisitions: { include: { sources: true } },
      trendItems: { include: { sources: true } },
    },
  });

  if (!original) throw new Error("Issue not found");
  if (original.status !== "PUBLISHED") throw new Error("Can only create revision of published issue");

  const newRevision = original.revision + 1;

  const newIssue = await prisma.issue.create({
    data: {
      slug: original.slug,
      title: original.title,
      headline: original.headline,
      keyTakeaways: original.keyTakeaways,
      introMarkets: original.introMarkets,
      introDeals: original.introDeals,
      introTrends: original.introTrends,
      weekStart: original.weekStart,
      weekEnd: original.weekEnd,
      revision: newRevision,
      status: "DRAFT",
    },
  });

  // Clone VC deals
  for (const deal of original.vcDeals) {
    const newDeal = await prisma.vcDeal.create({
      data: {
        issueId: newIssue.id,
        company: deal.company,
        roundSize: deal.roundSize,
        postMoneyValuation: deal.postMoneyValuation,
        keyInvestors: deal.keyInvestors,
        date: deal.date,
        sectorTags: deal.sectorTags,
        stage: deal.stage,
        geo: deal.geo,
        isTopDeal: deal.isTopDeal,
        commentary: deal.commentary,
        sortOrder: deal.sortOrder,
      },
    });
    for (const source of deal.sources) {
      await prisma.source.create({
        data: { url: source.url, label: source.label, quality: source.quality, vcDealId: newDeal.id },
      });
    }
  }

  // Clone acquisitions
  for (const acq of original.acquisitions) {
    const newAcq = await prisma.acquisition.create({
      data: {
        issueId: newIssue.id,
        acquirer: acq.acquirer,
        target: acq.target,
        dealValue: acq.dealValue,
        date: acq.date,
        rationaleTags: acq.rationaleTags,
        isTopDeal: acq.isTopDeal,
        commentary: acq.commentary,
        sortOrder: acq.sortOrder,
      },
    });
    for (const source of acq.sources) {
      await prisma.source.create({
        data: { url: source.url, label: source.label, quality: source.quality, acquisitionId: newAcq.id },
      });
    }
  }

  // Clone trend items
  for (const trend of original.trendItems) {
    const newTrend = await prisma.techTrendItem.create({
      data: {
        issueId: newIssue.id,
        title: trend.title,
        org: trend.org,
        category: trend.category,
        commentary: trend.commentary,
        knownUnknown: trend.knownUnknown,
        sortOrder: trend.sortOrder,
      },
    });
    for (const source of trend.sources) {
      await prisma.source.create({
        data: { url: source.url, label: source.label, quality: source.quality, trendItemId: newTrend.id },
      });
    }
  }

  return newIssue;
}
