"use client";

import { useEffect, useState } from "react";
import { use } from "react";
import Link from "next/link";
import { supabase } from "@/lib/supabaseClient";

export default function QuizPage({ params }: { params: Promise<{ id: string }> }) {
  const { id } = use(params);
  const [quiz, setQuiz] = useState<any>(null);
  const [questions, setQuestions] = useState<any[]>([]);
  const [err, setErr] = useState<string>("");

  useEffect(() => {
    (async () => {
      const { data: q, error: qErr } = await supabase
        .from("quizzes")
        .select("*")
        .eq("id", id)
        .single();

      if (qErr) {
        setErr(qErr.message);
        return;
      }
      setQuiz(q);

      const { data: qs, error: qsErr } = await supabase
        .from("questions")
        .select("*")
        .eq("quiz_id", id)
        .order("position", { ascending: true });

      if (qsErr) setErr(qsErr.message);
      else setQuestions(qs ?? []);
    })();
  }, [id]);

  if (err) {
    return (
      <div className="min-h-screen bg-gray-50 pt-8 pb-16">
        <div className="max-w-4xl mx-auto px-4">
          <div className="text-lg text-red-600">❌ {err}</div>
        </div>
      </div>
    );
  }

  if (!quiz) {
    return (
      <div className="min-h-screen bg-gray-50 pt-8 pb-16">
        <div className="max-w-4xl mx-auto px-4">
          <div className="text-lg text-gray-600">Loading...</div>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gray-50 pt-8 pb-16">
      <div className="max-w-2xl mx-auto px-4 space-y-6">
        <div className="bg-white rounded-lg p-8 shadow-sm space-y-4">
          <div>
            <h1 className="text-3xl font-bold text-gray-900">{quiz.title}</h1>
            <div className="text-black text-sm mt-2">
              Language: {quiz.language === "he" ? "🇮🇱 Hebrew" : "🇬🇧 English"} • Audience: {quiz.audience}
            </div>
          </div>
          <Link
            href={`/quiz/results/${id}`}
            className="inline-block bg-blue-600 hover:bg-blue-700 text-white font-bold py-3 px-6 rounded-lg transition duration-200 shadow-md hover:shadow-lg"
          >
            📊 View Results & Analytics
          </Link>
        </div>

        <div className="space-y-4">
          <h2 className="text-2xl font-bold text-gray-900">Questions ({questions.length})</h2>
          {questions.length === 0 ? (
            <div className="bg-white rounded-lg p-8 shadow-sm border border-gray-300 text-black text-center">
              <p className="text-lg">No questions yet</p>
              <p className="text-gray-600 mt-2">Questions will appear here once generated with AI</p>
            </div>
          ) : (
            questions.map((q) => (
            <div key={q.id} className="bg-white rounded-lg p-6 shadow-sm border border-gray-300 space-y-4">
              <div className="font-bold text-black text-lg">{q.position}. {q.prompt}</div>
              {q.choices && Array.isArray(q.choices) && (
                <ul className="space-y-2">
                  {q.choices.map((choice: string, idx: number) => (
                    <li
                      key={idx}
                      className={`text-sm p-3 rounded-lg font-medium ${
                        q.correct_index === idx
                          ? "bg-green-100 border-l-4 border-green-600 text-green-800"
                          : "bg-gray-50 text-black border border-gray-300"
                      }`}
                    >
                      {String.fromCharCode(65 + idx)}) {choice}
                    </li>
                  ))}
                </ul>
              )}
            </div>
            ))
          )}
        </div>
      </div>
    </div>
  );
}
