import Anthropic from "@anthropic-ai/sdk";
import {
  SYSTEM_PROMPT,
  MARKET_INTRO_PROMPT,
  DEAL_INTRO_PROMPT,
  TREND_INTRO_PROMPT,
  DEAL_COMMENTARY_PROMPT,
  TREND_COMMENTARY_PROMPT,
  KEY_TAKEAWAYS_PROMPT,
} from "./prompts";

function getClient() {
  const apiKey = process.env.ANTHROPIC_API_KEY;
  if (!apiKey) throw new Error("ANTHROPIC_API_KEY is not set");
  return new Anthropic({ apiKey });
}

async function generate(prompt: string, context: string): Promise<string> {
  const client = getClient();
  const filledPrompt = prompt.replace("{context}", context);

  const message = await client.messages.create({
    model: "claude-haiku-4-5-20251001",
    max_tokens: 500,
    system: SYSTEM_PROMPT,
    messages: [{ role: "user", content: filledPrompt }],
  });

  const textBlock = message.content.find((b) => b.type === "text");
  return textBlock ? textBlock.text.trim() : "";
}

export async function generateMarketIntro(contextData: string): Promise<string> {
  return generate(MARKET_INTRO_PROMPT, contextData);
}

export async function generateDealIntro(contextData: string): Promise<string> {
  return generate(DEAL_INTRO_PROMPT, contextData);
}

export async function generateTrendIntro(contextData: string): Promise<string> {
  return generate(TREND_INTRO_PROMPT, contextData);
}

export async function generateDealCommentary(contextData: string): Promise<string> {
  return generate(DEAL_COMMENTARY_PROMPT, contextData);
}

export async function generateTrendCommentary(contextData: string): Promise<string> {
  return generate(TREND_COMMENTARY_PROMPT, contextData);
}

export async function generateKeyTakeaways(contextData: string): Promise<string[]> {
  const result = await generate(KEY_TAKEAWAYS_PROMPT, contextData);
  // Parse numbered or bulleted list
  return result
    .split("\n")
    .map((line) => line.replace(/^[\d\.\-\*\•]\s*/, "").trim())
    .filter(Boolean)
    .slice(0, 3);
}
