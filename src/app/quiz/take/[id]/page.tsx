"use client";

import { useEffect, useState } from "react";
import { use } from "react";
import { supabase } from "@/lib/supabaseClient";

interface Question {
  id: string;
  prompt: string;
  choices: string[];
  correct_index: number;
}

interface Quiz {
  id: string;
  title: string;
  language: string;
  audience: string;
  description?: string;
}

export default function TakeQuizPage({ params }: { params: Promise<{ id: string }> }) {
  const { id } = use(params);
  const [quiz, setQuiz] = useState<Quiz | null>(null);
  const [questions, setQuestions] = useState<Question[]>([]);
  const [error, setError] = useState<string>("");
  const [loading, setLoading] = useState(true);
  const [respondentName, setRespondentName] = useState("");
  const [respondentEmail, setRespondentEmail] = useState("");
  const [submitted, setSubmitted] = useState(false);
  const [score, setScore] = useState(0);
  const [answers, setAnswers] = useState<{ [key: string]: number }>({});

  useEffect(() => {
    (async () => {
      try {
        const { data: q, error: qErr } = await supabase
          .from("quizzes")
          .select("*")
          .eq("id", id)
          .single();

        if (qErr) {
          setError(qErr.message);
          setLoading(false);
          return;
        }
        setQuiz(q);

        const { data: qs, error: qsErr } = await supabase
          .from("questions")
          .select("*")
          .eq("quiz_id", id)
          .order("position", { ascending: true });

        if (qsErr) {
          setError(qsErr.message);
        } else {
          setQuestions(qs ?? []);
        }
      } catch (err: any) {
        setError(err.message);
      } finally {
        setLoading(false);
      }
    })();
  }, [id]);

  const handleAnswerChange = (questionId: string, selectedIndex: number) => {
    setAnswers({ ...answers, [questionId]: selectedIndex });
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();

    if (!respondentName.trim()) {
      alert("Please enter your name");
      return;
    }

    try {
      // Calculate score
      let correctCount = 0;
      const userAnswers = questions.map((q) => {
        const selectedIndex = answers[q.id] ?? -1;
        const isCorrect = selectedIndex === q.correct_index;
        if (isCorrect) correctCount++;

        return {
          question_id: q.id,
          selected_index: selectedIndex,
          correct_index: q.correct_index,
          is_correct: isCorrect,
        };
      });

      // Submit to API
      const response = await fetch("/api/submit-quiz", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          quiz_id: id,
          respondent_name: respondentName,
          respondent_email: respondentEmail,
          answers: userAnswers,
          score: correctCount,
          total_questions: questions.length,
        }),
      });

      if (!response.ok) {
        const errData = await response.json();
        throw new Error(errData.error || "Failed to submit quiz");
      }

      setScore(correctCount);
      setSubmitted(true);
    } catch (err: any) {
      setError(err.message);
    }
  };

  if (loading) {
    return (
      <div className="min-h-screen bg-gray-50 pt-8 pb-16">
        <div className="max-w-4xl mx-auto px-4">
          <div className="text-lg text-gray-600">Loading quiz...</div>
        </div>
      </div>
    );
  }

  if (error) {
    return (
      <div className="min-h-screen bg-gray-50 pt-8 pb-16">
        <div className="max-w-4xl mx-auto px-4">
          <div className="text-lg text-red-600">❌ Error: {error}</div>
        </div>
      </div>
    );
  }

  if (!quiz) {
    return (
      <div className="min-h-screen bg-gray-50 pt-8 pb-16">
        <div className="max-w-4xl mx-auto px-4">
          <div className="text-lg text-gray-600">Quiz not found</div>
        </div>
      </div>
    );
  }

  if (submitted) {
    const percentage = Math.round((score / questions.length) * 100);
    return (
      <div className="min-h-screen bg-gray-50 pt-8 pb-16">
        <div className="max-w-2xl mx-auto px-4 flex items-center justify-center">
          <div className="bg-white rounded-lg p-12 shadow-sm border border-gray-300 text-center space-y-6 w-full">
            <div className="text-5xl">🎉</div>
            <h1 className="text-4xl font-bold text-gray-900">Quiz Complete!</h1>
            <div className="space-y-3">
              <p className="text-5xl font-bold text-blue-600">
                {score}/{questions.length}
              </p>
              <p className="text-2xl font-bold text-gray-900">You scored <span className="text-blue-600">{percentage}%</span></p>
            </div>
            {percentage >= 80 && <p className="text-xl text-green-600 font-semibold">🎉 Excellent work! You're a star!</p>}
            {percentage >= 60 && percentage < 80 && <p className="text-xl text-blue-600 font-semibold">👍 Good job! Keep it up!</p>}
            {percentage < 60 && <p className="text-xl text-orange-600 font-semibold">💪 Keep practicing! You'll get better!</p>}
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gray-50 pt-8 pb-16">
      <div className="max-w-2xl mx-auto px-4 space-y-6">
        <div className="bg-white rounded-lg p-8 shadow-sm space-y-3">
          <h1 className="text-3xl font-bold text-gray-900">{quiz.title}</h1>
          <div className="text-black text-sm">
            Language: {quiz.language === "he" ? "🇮🇱 Hebrew" : "🇬🇧 English"} • Audience: {quiz.audience}
          </div>
          {quiz.description && <p className="text-black text-sm mt-2">{quiz.description}</p>}
        </div>

        <form onSubmit={handleSubmit} className="space-y-6">
          {/* Respondent Info */}
          <div className="bg-white rounded-lg p-6 shadow-sm border border-gray-300 space-y-4">
            <h2 className="font-bold text-lg text-gray-900">👤 Your Information</h2>
            <div>
              <label className="block text-sm font-bold text-black mb-2">
                Full Name *
              </label>
              <input
                type="text"
                value={respondentName}
                onChange={(e) => setRespondentName(e.target.value)}
                className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent text-lg text-black"
                placeholder="Enter your name"
                required
              />
            </div>
            <div>
              <label className="block text-sm font-bold text-black mb-2">
                Email (optional)
              </label>
              <input
                type="email"
                value={respondentEmail}
                onChange={(e) => setRespondentEmail(e.target.value)}
                className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent text-lg text-black"
                placeholder="your@email.com"
              />
            </div>
          </div>

          {/* Questions */}
          <div className="space-y-4">
            <h2 className="text-xl font-bold text-gray-900">Questions ({questions.length})</h2>
            {questions.map((q, qIdx) => (
              <div key={q.id} className="bg-white rounded-lg p-6 shadow-sm border border-gray-300 space-y-3">
                <h3 className="font-bold text-black text-lg">{qIdx + 1}. {q.prompt}</h3>
                <div className="space-y-2">
                  {q.choices.map((choice: string, cIdx: number) => (
                    <label key={cIdx} className="flex items-center gap-3 cursor-pointer p-3 rounded-lg hover:bg-gray-50 border border-gray-300">
                      <input
                        type="radio"
                        name={`question_${q.id}`}
                        value={cIdx}
                        checked={answers[q.id] === cIdx}
                        onChange={() => handleAnswerChange(q.id, cIdx)}
                        className="w-5 h-5 text-blue-600 cursor-pointer"
                      />
                      <span className="text-black font-medium">{String.fromCharCode(65 + cIdx)}) {choice}</span>
                    </label>
                  ))}
                </div>
              </div>
            ))}
          </div>

          <button
            type="submit"
            className="w-full bg-blue-600 hover:bg-blue-700 text-white font-bold py-3 px-6 rounded-lg transition duration-200 shadow-md hover:shadow-lg text-lg"
          >
            ✅ Submit Quiz
          </button>
        </form>
      </div>
    </div>
  );
}
