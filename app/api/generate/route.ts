import { NextRequest, NextResponse } from "next/server";
import OpenAI from "openai";

function getClient() {
  const apiKey = process.env.OPENAI_API_KEY;
  if (!apiKey) throw new Error("Missing OPENAI_API_KEY environment variable");
  return new OpenAI({ apiKey, baseURL: "https://api.deepseek.com/v1" });
}

export async function POST(req: NextRequest) {
  try {
    const { prospectCompany, prospectRole, productService, painPoints } = await req.json();

    const prompt = `You are an expert sales consultant. Generate a comprehensive discovery call script for a sales call.

**Context:**
- Prospect Company: ${prospectCompany}
- Prospect Role: ${prospectRole}
- Product/Service Being Sold: ${productService}
- Key Pain Points to Explore: ${painPoints}

Generate a complete discovery call script with the following sections:

1. **PRE-CALL PREPARATION** — What to prepare before the call, including research notes and objectives.

2. **OPENING & RAPPORT (2-3 minutes)** — Warm introduction, mutual introductions, setting the agenda and confirming the goal of the call.

3. **DISCOVERY QUESTIONS** — A structured list of questions to explore the prospect's situation, organized by category (current state, challenges, impact, desired outcome). Include timing estimates for each question.

4. **QUALIFICATION CHECK** — Budget, authority, need, timeline, and technology fit questions to qualify the opportunity.

5. **PRESENTATION FIT** — How to position ${productService} in response to the pain points discovered. Key value propositions to highlight.

6. **CLOSE & NEXT STEPS** — How to end the call, summarize commitments, and define concrete next steps.

Format with clear headings, bullet points, timing annotations, and note-taking prompts where relevant. Make it practical and actionable for a real sales call.`;

    const client = getClient();
    const completion = await client.chat.completions.create({
      model: "deepseek-chat",
      messages: [
        {
          role: "system",
          content: "You are an expert sales coach and B2B sales consultant. Generate professional, practical, and well-structured discovery call scripts.",
        },
        {
          role: "user",
          content: prompt,
        },
      ],
      temperature: 0.7,
      max_tokens: 2000,
    });

    const result = completion.choices[0]?.message?.content || "No content generated.";
    return NextResponse.json({ result });
  } catch (error: unknown) {
    console.error("Generation error:", error);
    const message = error instanceof Error ? error.message : "Internal server error";
    return NextResponse.json({ error: message }, { status: 500 });
  }
}
