"use client";

import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import Link from "next/link";
import { supabase } from "@/lib/supabaseClient";

interface Quiz {
  id: string;
  title: string;
  language: string;
  audience: string;
  created_at: string;
}

export default function MyQuizzesPage() {
  const router = useRouter();
  const [quizzes, setQuizzes] = useState<Quiz[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string>("");
  const [userId, setUserId] = useState<string | null>(null);
  const [deletingId, setDeletingId] = useState<string | null>(null);

  useEffect(() => {
    (async () => {
      try {
        // Get current user
        const { data } = await supabase.auth.getUser();
        const currentUserId = data.user?.id;

        if (!currentUserId) {
          setError("Please login first to view your quizzes");
          setLoading(false);
          return;
        }

        setUserId(currentUserId);

        // Fetch user's quizzes
        const { data: q, error: qErr } = await supabase
          .from("quizzes")
          .select("id, title, language, audience, created_at")
          .eq("owner_id", currentUserId)
          .order("created_at", { ascending: false });

        if (qErr) {
          setError(qErr.message);
        } else {
          setQuizzes(q ?? []);
        }
      } catch (err: any) {
        setError(err.message);
      } finally {
        setLoading(false);
      }
    })();
  }, []);

  const handleDeleteQuiz = async (quizId: string, e: React.MouseEvent) => {
    e.preventDefault();
    e.stopPropagation();

    if (!confirm("Are you sure you want to delete this quiz? This action cannot be undone.")) {
      return;
    }

    setDeletingId(quizId);
    try {
      // Delete quiz responses first (due to foreign key constraint)
      const { error: respError } = await supabase.from("quiz_responses").delete().eq("quiz_id", quizId);
      if (respError) {
        setError(`Failed to delete responses: ${respError.message}`);
        setDeletingId(null);
        return;
      }

      // Delete quiz questions
      const { error: qError } = await supabase.from("questions").delete().eq("quiz_id", quizId);
      if (qError) {
        setError(`Failed to delete questions: ${qError.message}`);
        setDeletingId(null);
        return;
      }

      // Delete quiz
      const { error: quizError } = await supabase.from("quizzes").delete().eq("id", quizId);

      if (quizError) {
        setError(`Failed to delete quiz: ${quizError.message}`);
      } else {
        setQuizzes(quizzes.filter((q) => q.id !== quizId));
        setError("");
      }
    } catch (err: any) {
      setError(`Error deleting quiz: ${err.message}`);
    } finally {
      setDeletingId(null);
    }
  };

  if (loading) {
    return (
      <div className="min-h-screen bg-gray-50 pt-8 pb-16">
        <div className="max-w-4xl mx-auto px-4">
          <div className="text-lg text-gray-600">Loading your quizzes...</div>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gray-50 pt-8 pb-16">
      <div className="max-w-4xl mx-auto px-4 space-y-8">
        {/* Header */}
        <div className="bg-white rounded-lg p-8 shadow-sm space-y-4">
          <h1 className="text-3xl font-bold text-gray-900">My Quizzes</h1>
          <p className="text-black">Select a quiz to view results and analytics</p>
        </div>

        {error && (
          <div className="bg-red-100 border border-red-300 text-red-800 p-4 rounded-lg">
            ❌ {error}
          </div>
        )}

        {quizzes.length === 0 ? (
          <div className="bg-white rounded-lg p-8 shadow-sm text-center space-y-4">
            <div className="text-4xl">📚</div>
            <p className="text-lg text-gray-600">No quizzes yet</p>
            <p className="text-gray-500 mb-4">Create your first quiz to get started!</p>
            <Link
              href="/quiz/new"
              className="inline-block bg-blue-600 hover:bg-blue-700 text-white font-bold py-3 px-6 rounded-lg transition-all"
            >
              ✨ Create Quiz
            </Link>
          </div>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            {quizzes.map((quiz) => (
              <div key={quiz.id} className="relative">
                <Link
                  href={`/quiz/results/${quiz.id}`}
                >
                  <div className="bg-white rounded-lg p-6 shadow-sm hover:shadow-md transition-all cursor-pointer border border-gray-300 h-full">
                    <h3 className="text-xl font-bold text-gray-900 mb-2">{quiz.title}</h3>
                    <div className="space-y-2 text-sm text-black mb-4">
                      <p>
                        <span className="font-semibold">Language:</span>{" "}
                        {quiz.language === "he" ? "🇮🇱 Hebrew" : "🇬🇧 English"}
                      </p>
                      <p>
                        <span className="font-semibold">Audience:</span> {quiz.audience}
                      </p>
                      <p>
                        <span className="font-semibold">Created:</span>{" "}
                        {new Date(quiz.created_at).toLocaleDateString()}
                      </p>
                    </div>
                    <div className="pt-4 border-t border-gray-200">
                      <span className="text-blue-600 font-semibold hover:text-blue-700">
                        View Results →
                      </span>
                    </div>
                  </div>
                </Link>
                <button
                  onClick={(e) => handleDeleteQuiz(quiz.id, e)}
                  disabled={deletingId === quiz.id}
                  className="absolute top-3 right-3 bg-red-600 hover:bg-red-700 disabled:bg-gray-400 text-white font-bold py-1 px-3 rounded text-sm transition-all"
                >
                  {deletingId === quiz.id ? "Deleting..." : "🗑️"}
                </button>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}
