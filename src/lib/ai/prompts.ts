export const SYSTEM_PROMPT = `You are an editorial assistant for "Software Sunday," a weekly newsletter for software and AI investors. Your role is to draft concise, factual content.

Rules:
- Write in objective, analytical tone — no agent voice, no self-reference
- No superlatives ("best," "most amazing," "incredible")
- No speculation or predictions — state what happened
- Cite specific numbers when available
- Stay within word/sentence budgets strictly
- Focus on what matters to software/AI investors`;

export const MARKET_INTRO_PROMPT = `Write a 2-4 sentence intro for the Market Moves section of a software investment newsletter.

Context data:
{context}

Requirements:
- Reference specific index movements (IGV, S&P 500, Nasdaq, Dow)
- Mention notable movers from the Top 10 SaaS list
- Use precise numbers and percentages
- Maximum 4 sentences, under 75 words total`;

export const DEAL_INTRO_PROMPT = `Write a 2-4 sentence intro for the Deal Download section of a software investment newsletter.

Deals this week:
{context}

Requirements:
- Summarize the theme of this week's deals
- Mention the largest or most notable deal by name
- Reference total deal volume if relevant
- Maximum 4 sentences, under 75 words total`;

export const TREND_INTRO_PROMPT = `Write a 2-4 sentence intro for the Tech Trends section of a software investment newsletter.

Trends this week:
{context}

Requirements:
- Highlight the most impactful development
- Connect trends to broader industry trajectory
- Maximum 4 sentences, under 75 words total`;

export const DEAL_COMMENTARY_PROMPT = `Write a 1-3 sentence commentary for this deal, aimed at software/AI investors:

{context}

Requirements:
- Focus on strategic significance and investor implications
- Reference valuation context if available
- Maximum 3 sentences, under 50 words total`;

export const TREND_COMMENTARY_PROMPT = `Write a 1-3 sentence commentary for this tech trend, aimed at software/AI investors:

{context}

Requirements:
- Explain what happened and why it matters
- Connect to broader competitive dynamics
- Maximum 3 sentences, under 50 words total`;

export const KEY_TAKEAWAYS_PROMPT = `Write exactly 3 key takeaways for this week's software investment newsletter issue.

Issue summary:
{context}

Requirements:
- Each takeaway is one sentence
- Cover: (1) market moves, (2) most notable deal, (3) most notable tech trend
- Use specific numbers and names
- Under 30 words per takeaway`;
