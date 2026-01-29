import { NextResponse } from "next/server";
import { createServerSupabase } from "@/lib/supabaseClient";

interface Answer {
  question_id: string;
  selected_index: number;
  correct_index: number;
  is_correct: boolean;
}

export async function POST(req: Request) {
  try {
    const body = await req.json();
    const { quiz_id, respondent_name, respondent_email, answers, score, total_questions } = body;

    if (!quiz_id || !respondent_name || !answers || score === undefined || !total_questions) {
      return NextResponse.json(
        { error: "Missing required fields: quiz_id, respondent_name, answers, score, total_questions" },
        { status: 400 }
      );
    }

    const supabase = createServerSupabase();

    // Save the response to the database
    const { error } = await supabase
      .from("quiz_responses")
      .insert({
        quiz_id,
        respondent_name,
        respondent_email: respondent_email || null,
        answers, // Store the full answer details as JSONB
        score,
        total_questions,
      });

    if (error) {
      console.error("Database error:", error);
      return NextResponse.json({ error: "Failed to save quiz response" }, { status: 500 });
    }

    return NextResponse.json({ success: true, score, total_questions });
  } catch (err: any) {
    console.error("Error submitting quiz:", err);
    return NextResponse.json({ error: err.message || "Internal server error" }, { status: 500 });
  }
}
