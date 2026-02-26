import { z } from "zod/v4";

// --- Issue ---

export const updateIssueSchema = z.object({
  title: z.string().min(1).optional(),
  headline: z.string().optional(),
  keyTakeaways: z.array(z.string()).max(3).optional(),
  introMarkets: z.string().optional(),
  introDeals: z.string().optional(),
  introTrends: z.string().optional(),
});

export const createIssueSchema = z.object({
  weekEndDate: z.string().regex(/^\d{4}-\d{2}-\d{2}$/, "Must be yyyy-mm-dd format"),
});

// --- Source ---

export const sourceSchema = z.object({
  url: z.url("Must be a valid URL"),
  label: z.string().nullable().optional(),
  quality: z.enum(["PRIMARY", "REPUTABLE_SECONDARY", "SECONDARY"]),
});

// --- VC Deal ---

export const vcDealSchema = z.object({
  company: z.string().min(1, "Company name is required"),
  roundSize: z.string().nullable().optional(),
  postMoneyValuation: z.string().nullable().optional(),
  keyInvestors: z.array(z.string()).default([]),
  date: z.string().regex(/^\d{4}-\d{2}-\d{2}$/, "Must be yyyy-mm-dd format"),
  sectorTags: z.array(z.string()).default([]),
  stage: z.enum(["SEED", "SERIES_A", "SERIES_B", "SERIES_C", "LATE_STAGE", "GROWTH"]).nullable().optional(),
  geo: z.string().nullable().optional(),
  isTopDeal: z.boolean().default(false),
  commentary: z.string().nullable().optional(),
  sortOrder: z.number().int().default(0),
  sources: z.array(sourceSchema).min(1, "At least one source is required"),
});

// --- Acquisition ---

export const acquisitionSchema = z.object({
  acquirer: z.string().min(1, "Acquirer name is required"),
  target: z.string().min(1, "Target name is required"),
  dealValue: z.string().nullable().optional(),
  date: z.string().regex(/^\d{4}-\d{2}-\d{2}$/, "Must be yyyy-mm-dd format"),
  rationaleTags: z.array(z.string()).default([]),
  isTopDeal: z.boolean().default(false),
  commentary: z.string().nullable().optional(),
  sortOrder: z.number().int().default(0),
  sources: z.array(sourceSchema).min(1, "At least one source is required"),
});

// --- Tech Trend Item ---

export const techTrendItemSchema = z.object({
  title: z.string().min(1, "Title is required"),
  org: z.string().min(1, "Organization is required"),
  category: z.enum([
    "MODEL_RELEASE",
    "PRODUCT_LAUNCH",
    "RESEARCH",
    "INFRASTRUCTURE",
    "POLICY",
    "PARTNERSHIP",
    "OTHER",
  ]),
  commentary: z.string().min(1, "Commentary is required"),
  knownUnknown: z.enum(["KNOWN", "UNKNOWN"]).default("KNOWN"),
  sortOrder: z.number().int().default(0),
  sources: z.array(sourceSchema).min(1, "At least one link is required").max(3, "Maximum 3 links"),
});

// --- Type exports ---

export type UpdateIssueInput = z.infer<typeof updateIssueSchema>;
export type CreateIssueInput = z.infer<typeof createIssueSchema>;
export type SourceInput = z.infer<typeof sourceSchema>;
export type VcDealInput = z.infer<typeof vcDealSchema>;
export type AcquisitionInput = z.infer<typeof acquisitionSchema>;
export type TechTrendItemInput = z.infer<typeof techTrendItemSchema>;
