"use server";

import { prisma } from "@/lib/db";
import type { VcDealInput, AcquisitionInput } from "@/lib/validations";

// --- VC Deals ---

export async function createVcDeal(issueId: string, data: VcDealInput) {
  // Validate top deal limit
  if (data.isTopDeal) {
    const topCount = await prisma.vcDeal.count({
      where: { issueId, isTopDeal: true },
    });
    const maTopCount = await prisma.acquisition.count({
      where: { issueId, isTopDeal: true },
    });
    if (topCount + maTopCount >= 4) {
      throw new Error("Maximum 4 top deals per issue");
    }
  }

  const { sources, ...dealData } = data;

  const deal = await prisma.vcDeal.create({
    data: {
      issueId,
      ...dealData,
      date: new Date(dealData.date),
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

  return deal;
}

export async function updateVcDeal(id: string, data: VcDealInput) {
  const { sources, ...dealData } = data;

  // Delete existing sources and recreate
  await prisma.source.deleteMany({ where: { vcDealId: id } });

  const deal = await prisma.vcDeal.update({
    where: { id },
    data: {
      ...dealData,
      date: new Date(dealData.date),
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

  return deal;
}

export async function deleteVcDeal(id: string) {
  await prisma.vcDeal.delete({ where: { id } });
}

// --- Acquisitions ---

export async function createAcquisition(issueId: string, data: AcquisitionInput) {
  if (data.isTopDeal) {
    const topCount = await prisma.vcDeal.count({
      where: { issueId, isTopDeal: true },
    });
    const maTopCount = await prisma.acquisition.count({
      where: { issueId, isTopDeal: true },
    });
    if (topCount + maTopCount >= 4) {
      throw new Error("Maximum 4 top deals per issue");
    }
  }

  const { sources, ...acqData } = data;

  return prisma.acquisition.create({
    data: {
      issueId,
      ...acqData,
      date: new Date(acqData.date),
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

export async function updateAcquisition(id: string, data: AcquisitionInput) {
  const { sources, ...acqData } = data;

  await prisma.source.deleteMany({ where: { acquisitionId: id } });

  return prisma.acquisition.update({
    where: { id },
    data: {
      ...acqData,
      date: new Date(acqData.date),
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

export async function deleteAcquisition(id: string) {
  await prisma.acquisition.delete({ where: { id } });
}
