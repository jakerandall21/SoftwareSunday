import type {
  SourceQuality,
  DealStage,
  TrendCategory,
  KnownUnknown,
  ReturnWindow,
} from "@/generated/prisma/client";

// --- Snapshot Data Types ---
// Used by snapshot builder, admin preview, and all public rendering components

export interface SnapshotData {
  issue: SnapshotIssue;
  marketData: SnapshotMarketData;
  deals: SnapshotDeals;
  trends: SnapshotTrend[];
}

export interface SnapshotIssue {
  slug: string;
  title: string;
  revision: number;
  headline: string;
  keyTakeaways: string[];
  introMarkets: string;
  introDeals: string;
  introTrends: string;
  weekStart: string; // ISO date
  weekEnd: string;   // ISO date
  publishedAt: string; // ISO datetime
}

export interface SnapshotMarketData {
  indexComparison: IndexDataPoint[];
  topSaas: SaasPerformance[];
}

export interface IndexDataPoint {
  date: string; // ISO date
  IGV: number | null;
  SPY: number | null;
  QQQ: number | null;
  DIA: number | null;
}

export interface SaasPerformance {
  symbol: string;
  name: string;
  returns: Record<ReturnWindow, number | null>;
  sparklineData: number[];
  marketCap?: string;
}

export interface SnapshotDeals {
  vcDeals: SnapshotVcDeal[];
  acquisitions: SnapshotAcquisition[];
  topDeals: (SnapshotVcDeal | SnapshotAcquisition)[];
}

export interface SnapshotVcDeal {
  id: string;
  type: "vc";
  company: string;
  roundSize: string | null;
  postMoneyValuation: string | null;
  keyInvestors: string[];
  date: string;
  sectorTags: string[];
  stage: DealStage | null;
  geo: string | null;
  isTopDeal: boolean;
  commentary: string | null;
  sources: SnapshotSource[];
}

export interface SnapshotAcquisition {
  id: string;
  type: "ma";
  acquirer: string;
  target: string;
  dealValue: string | null;
  date: string;
  rationaleTags: string[];
  isTopDeal: boolean;
  commentary: string | null;
  sources: SnapshotSource[];
}

export interface SnapshotSource {
  url: string;
  label: string | null;
  quality: SourceQuality;
}

export interface SnapshotTrend {
  id: string;
  title: string;
  org: string;
  category: TrendCategory;
  commentary: string;
  knownUnknown: KnownUnknown;
  sources: SnapshotSource[];
}

// --- Form Types ---

export type { SourceQuality, DealStage, TrendCategory, KnownUnknown, ReturnWindow };
