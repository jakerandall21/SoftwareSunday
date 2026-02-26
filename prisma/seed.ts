import { PrismaClient } from "../src/generated/prisma/client";
import { PrismaPg } from "@prisma/adapter-pg";

const adapter = new PrismaPg({ connectionString: process.env.DATABASE_URL! });
const prisma = new PrismaClient({ adapter });

async function main() {
  // --- Company Universe: Index ETFs ---
  const indices = [
    { symbol: "IGV", name: "iShares Expanded Tech-Software Sector ETF", listType: "INDEX" as const },
    { symbol: "SPY", name: "SPDR S&P 500 ETF Trust", listType: "INDEX" as const },
    { symbol: "QQQ", name: "Invesco QQQ Trust", listType: "INDEX" as const },
    { symbol: "DIA", name: "SPDR Dow Jones Industrial Average ETF", listType: "INDEX" as const },
  ];

  // --- Company Universe: Top 10 SaaS ---
  const saasTop10 = [
    { symbol: "CRM", name: "Salesforce", listType: "SAAS_TOP10" as const },
    { symbol: "NOW", name: "ServiceNow", listType: "SAAS_TOP10" as const },
    { symbol: "ADBE", name: "Adobe", listType: "SAAS_TOP10" as const },
    { symbol: "INTU", name: "Intuit", listType: "SAAS_TOP10" as const },
    { symbol: "SNOW", name: "Snowflake", listType: "SAAS_TOP10" as const },
    { symbol: "PANW", name: "Palo Alto Networks", listType: "SAAS_TOP10" as const },
    { symbol: "CRWD", name: "CrowdStrike", listType: "SAAS_TOP10" as const },
    { symbol: "DDOG", name: "Datadog", listType: "SAAS_TOP10" as const },
    { symbol: "ZS", name: "Zscaler", listType: "SAAS_TOP10" as const },
    { symbol: "MDB", name: "MongoDB", listType: "SAAS_TOP10" as const },
  ];

  for (const company of [...indices, ...saasTop10]) {
    await prisma.companyUniverse.upsert({
      where: { symbol: company.symbol },
      update: { name: company.name, listType: company.listType },
      create: company,
    });
  }

  console.log("Seeded company universe: 4 indices + 10 SaaS tickers");

  // --- Sample draft issue ---
  const weekEnd = new Date("2026-03-01"); // Sunday
  const weekStart = new Date("2026-02-23"); // Monday

  const issue = await prisma.issue.upsert({
    where: { slug_revision: { slug: "2026-03-01", revision: 1 } },
    update: {},
    create: {
      slug: "2026-03-01",
      title: "Software Sunday — March 1, 2026",
      headline: "SaaS Rally Continues as AI Infrastructure Deals Surge",
      keyTakeaways: [
        "IGV up 3.2% WoW as software names extend gains on strong enterprise demand.",
        "Databricks closes $2B Series J at $62B valuation, marking the largest private AI deal of 2026.",
        "OpenAI launches GPT-5 Turbo; Anthropic ships Claude 4.5 Haiku — inference cost war accelerates.",
      ],
      introMarkets:
        "Software stocks had a strong week, with IGV outpacing the broader market. The Nasdaq gained 1.8% while the Dow was essentially flat. SaaS valuations continue to re-rate higher on the back of improving net retention metrics and AI feature monetization.",
      introDeals:
        "This was a banner week for AI infrastructure funding. Two mega-rounds dominated headlines, with Databricks and Scale AI each raising north of $1B. M&A activity picked up with ServiceNow acquiring a mid-market observability platform.",
      introTrends:
        "The AI model frontier continued to advance with two major launches. Inference costs dropped significantly, and new reasoning capabilities emerged. Enterprise adoption metrics suggest the second wave of AI deployment is accelerating.",
      weekStart,
      weekEnd,
    },
  });

  // --- Sample VC Deals ---
  const deal1 = await prisma.vcDeal.upsert({
    where: { id: "seed-deal-1" },
    update: {},
    create: {
      id: "seed-deal-1",
      issueId: issue.id,
      company: "Databricks",
      roundSize: "$2B",
      postMoneyValuation: "$62B",
      keyInvestors: ["Thrive Capital", "a16z", "DST Global"],
      date: new Date("2026-02-27"),
      sectorTags: ["AI Infrastructure", "Data Platform"],
      stage: "GROWTH",
      isTopDeal: true,
      commentary:
        "Databricks continues its ascent as the dominant data + AI platform. The $62B valuation represents a 55% premium to its 2024 round, driven by accelerating ARR growth above $3B.",
      sortOrder: 1,
    },
  });

  await prisma.source.createMany({
    data: [
      { url: "https://example.com/databricks-series-j", label: "TechCrunch", quality: "PRIMARY", vcDealId: deal1.id },
      { url: "https://example.com/databricks-valuation", label: "Bloomberg", quality: "REPUTABLE_SECONDARY", vcDealId: deal1.id },
    ],
    skipDuplicates: true,
  });

  const deal2 = await prisma.vcDeal.upsert({
    where: { id: "seed-deal-2" },
    update: {},
    create: {
      id: "seed-deal-2",
      issueId: issue.id,
      company: "Scale AI",
      roundSize: "$1.3B",
      postMoneyValuation: "$25B",
      keyInvestors: ["Accel", "Tiger Global", "Index Ventures"],
      date: new Date("2026-02-25"),
      sectorTags: ["AI Infrastructure", "Data Labeling"],
      stage: "LATE_STAGE",
      isTopDeal: true,
      commentary:
        "Scale AI raised at a significant step-up as demand for high-quality training data and RLHF pipelines surges alongside frontier model development.",
      sortOrder: 2,
    },
  });

  await prisma.source.createMany({
    data: [
      { url: "https://example.com/scale-ai-round", label: "The Information", quality: "PRIMARY", vcDealId: deal2.id },
    ],
    skipDuplicates: true,
  });

  // --- Sample Acquisition ---
  const acq1 = await prisma.acquisition.upsert({
    where: { id: "seed-acq-1" },
    update: {},
    create: {
      id: "seed-acq-1",
      issueId: issue.id,
      acquirer: "ServiceNow",
      target: "Lightstep",
      dealValue: "$480M",
      date: new Date("2026-02-26"),
      rationaleTags: ["Observability", "Platform Expansion"],
      isTopDeal: true,
      commentary:
        "ServiceNow deepens its observability capabilities with Lightstep acquisition, adding distributed tracing to its IT operations suite.",
      sortOrder: 1,
    },
  });

  await prisma.source.createMany({
    data: [
      { url: "https://example.com/servicenow-lightstep", label: "Reuters", quality: "PRIMARY", acquisitionId: acq1.id },
    ],
    skipDuplicates: true,
  });

  // --- Sample Tech Trends ---
  const trend1 = await prisma.techTrendItem.upsert({
    where: { id: "seed-trend-1" },
    update: {},
    create: {
      id: "seed-trend-1",
      issueId: issue.id,
      title: "GPT-5 Turbo Launch",
      org: "OpenAI",
      category: "MODEL_RELEASE",
      commentary:
        "OpenAI launched GPT-5 Turbo with 2x inference speed and 40% cost reduction. The model introduces native tool-use and improved reasoning chains. Early benchmarks show significant gains on coding and mathematical problem-solving.",
      knownUnknown: "KNOWN",
      sortOrder: 1,
    },
  });

  await prisma.source.createMany({
    data: [
      { url: "https://example.com/gpt5-turbo", label: "OpenAI Blog", quality: "PRIMARY", trendItemId: trend1.id },
      { url: "https://example.com/gpt5-benchmarks", label: "AI Index", quality: "REPUTABLE_SECONDARY", trendItemId: trend1.id },
    ],
    skipDuplicates: true,
  });

  const trend2 = await prisma.techTrendItem.upsert({
    where: { id: "seed-trend-2" },
    update: {},
    create: {
      id: "seed-trend-2",
      issueId: issue.id,
      title: "Claude 4.5 Haiku Release",
      org: "Anthropic",
      category: "MODEL_RELEASE",
      commentary:
        "Anthropic released Claude 4.5 Haiku, its fastest and most cost-effective model. The model targets high-throughput enterprise workflows with sub-100ms time to first token.",
      knownUnknown: "KNOWN",
      sortOrder: 2,
    },
  });

  await prisma.source.createMany({
    data: [
      { url: "https://example.com/claude-haiku", label: "Anthropic Blog", quality: "PRIMARY", trendItemId: trend2.id },
    ],
    skipDuplicates: true,
  });

  console.log("Seeded sample issue with 2 VC deals, 1 acquisition, 2 tech trends");
}

main()
  .catch((e) => {
    console.error(e);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
