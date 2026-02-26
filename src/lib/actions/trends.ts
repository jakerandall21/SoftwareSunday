"use server";

import { prisma } from "@/lib/db";
import type { TechTrendItemInput } from "@/lib/validations";

export async function createTrendItem(issueId: string, data: TechTrendItemInput) {
  const { sources, ...trendData } = data;

  return prisma.techTrendItem.create({
    data: {
      issueId,
      ...trendData,
      sources: {
        create: sources.map((s) => ({
          url: s.url,
          label: s.label ?? null,
          quality: s.quality,
        })),
      },
    },
    include: { sources: true },
  });
}

export async function updateTrendItem(id: string, data: TechTrendItemInput) {
  const { sources, ...trendData } = data;

  await prisma.source.deleteMany({ where: { trendItemId: id } });

  return prisma.techTrendItem.update({
    where: { id },
    data: {
      ...trendData,
      sources: {
        create: sources.map((s) => ({
          url: s.url,
          label: s.label ?? null,
          quality: s.quality,
        })),
      },
    },
    include: { sources: true },
  });
}

export async function deleteTrendItem(id: string) {
  await prisma.techTrendItem.delete({ where: { id } });
}
