import { NextResponse } from "next/server";
import { createServerSupabase } from "@/lib/supabaseClient";

type GeneratedItem = {
  question: string;
  choices: string[];
  correct_index: number;
};

function tryParseJsonText(text: string) {
  try {
    return JSON.parse(text);
  } catch (e) {
    // attempt to extract JSON array substring
    const start = text.indexOf("[");
    const end = text.lastIndexOf("]");
    if (start !== -1 && end !== -1) {
      const sub = text.slice(start, end + 1);
      try {
        return JSON.parse(sub);
      } catch (err) {
        return null;
      }
    }
    return null;
  }
}

export async function POST(req: Request) {
  try {
    const body = await req.json();
    const { quizId, description = "", language = "en", audience = "", count = 5 } = body;

    if (!quizId) return NextResponse.json({ error: "quizId is required" }, { status: 400 });

    const GROQ_API_URL = process.env.GROQ_API_URL;
    const GROQ_API_KEY = process.env.GROQ_API_KEY;
    if (!GROQ_API_URL || !GROQ_API_KEY) {
      return NextResponse.json({ error: "GROQ_API_URL or GROQ_API_KEY not configured" }, { status: 500 });
    }

    const prompt = `You are a helpful quiz generator. Produce ${count} multiple-choice questions based on the following description. Each question must have exactly 4 choices and one correct answer. Return ONLY valid JSON (no extra text): an array of objects with keys: "question" (string), "choices" (array of 4 strings), "correct_index" (integer 0-3). Description: ${description} Language: ${language} Audience: ${audience}`;

    const groqResp = await fetch(GROQ_API_URL, {
      method: "POST",
      headers: {
        "Authorization": `Bearer ${GROQ_API_KEY}`,
        "Content-Type": "application/json",
      },
      body: JSON.stringify({
        model: "llama-3.3-70b-versatile",
        messages: [
          {
            role: "system",
            content: "You are a quiz question generator. Always respond with ONLY valid JSON, no extra text or markdown.",
          },
          {
            role: "user",
            content: prompt,
          },
        ],
        temperature: 0.3,
        max_tokens: 4000,
      }),
    });

    const json = await groqResp.json();
    if (!groqResp.ok) {
      return NextResponse.json({ 
        error: `Grok API error: ${json.error?.message ?? JSON.stringify(json)}`,
        status: groqResp.status,
        fullResponse: json,
      }, { status: groqResp.status });
    }

    const text = json.choices?.[0]?.message?.content ?? "";
    const parsed = tryParseJsonText(text);
    if (!parsed || !Array.isArray(parsed)) {
      return NextResponse.json({ error: "Failed to parse model output as JSON array", raw: text }, { status: 500 });
    }

    const items: GeneratedItem[] = [];
    for (const it of parsed) {
      if (!it || typeof it.question !== "string" || !Array.isArray(it.choices) || typeof it.correct_index !== "number") continue;
      // normalize to exactly 4 choices
      const choices = it.choices.slice(0, 4);
      while (choices.length < 4) choices.push("");
      items.push({ question: it.question.trim(), choices, correct_index: Math.max(0, Math.min(3, it.correct_index)) });
    }

    if (items.length === 0) {
      return NextResponse.json({ error: "Model returned no valid questions", raw: text }, { status: 500 });
    }

    const supabase = createServerSupabase();

    // update quiz description if provided
    if (description) {
      await supabase.from("quizzes").update({ description }).eq("id", quizId);
    }

    const toInsert = items.map((it, idx) => ({
      quiz_id: quizId,
      position: idx + 1,
      prompt: it.question,
      type: "mcq",
      choices: it.choices,
      correct_index: it.correct_index,
    }));

    const { data: inserted, error } = await supabase.from("questions").insert(toInsert).select("*");
    if (error) return NextResponse.json({ error: error.message }, { status: 500 });

    return NextResponse.json({ inserted });
  } catch (err: any) {
    return NextResponse.json({ error: err.message ?? String(err) }, { status: 500 });
  }
}
