import { NextResponse } from "next/server";
import { getSession } from "@/lib/session";
import {
  generateMarketIntro,
  generateDealIntro,
  generateTrendIntro,
  generateDealCommentary,
  generateTrendCommentary,
  generateKeyTakeaways,
} from "@/lib/ai/generate";

type GenerateType = "market_intro" | "deal_intro" | "trend_intro" | "deal_commentary" | "trend_commentary" | "key_takeaways";

export async function POST(request: Request) {
  // Auth check
  const session = await getSession();
  if (!session.isLoggedIn) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  try {
    const { type, context } = (await request.json()) as {
      type: GenerateType;
      context: string;
    };

    if (!type || !context) {
      return NextResponse.json({ error: "type and context are required" }, { status: 400 });
    }

    let result: string | string[];

    switch (type) {
      case "market_intro":
        result = await generateMarketIntro(context);
        break;
      case "deal_intro":
        result = await generateDealIntro(context);
        break;
      case "trend_intro":
        result = await generateTrendIntro(context);
        break;
      case "deal_commentary":
        result = await generateDealCommentary(context);
        break;
      case "trend_commentary":
        result = await generateTrendCommentary(context);
        break;
      case "key_takeaways":
        result = await generateKeyTakeaways(context);
        break;
      default:
        return NextResponse.json({ error: "Invalid generation type" }, { status: 400 });
    }

    return NextResponse.json({ result });
  } catch (error) {
    return NextResponse.json(
      { error: error instanceof Error ? error.message : "Generation failed" },
      { status: 500 }
    );
  }
}
