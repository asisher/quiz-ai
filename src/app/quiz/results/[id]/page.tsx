"use client";

import { useEffect, useState } from "react";
import { use } from "react";
import { useRouter } from "next/navigation";
import { supabase } from "@/lib/supabaseClient";

interface QuizResponse {
  id: string;
  respondent_name: string;
  respondent_email: string;
  score: number;
  total_questions: number;
  created_at: string;
  answers: any[];
}

interface Quiz {
  id: string;
  title: string;
  language: string;
  audience: string;
}

export default function ResultsPage({ params }: { params: Promise<{ id: string }> }) {
  const router = useRouter();
  const { id } = use(params);
  const [quiz, setQuiz] = useState<Quiz | null>(null);
  const [responses, setResponses] = useState<QuizResponse[]>([]);
  const [error, setError] = useState<string>("");
  const [loading, setLoading] = useState(true);
  const [selectedResponse, setSelectedResponse] = useState<QuizResponse | null>(null);
  const [shareLink, setShareLink] = useState<string>("");
  const [isDeleting, setIsDeleting] = useState(false);

  useEffect(() => {
    (async () => {
      try {
        // Fetch quiz details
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

        // Generate shareable link
        const baseUrl = typeof window !== "undefined" ? window.location.origin : "";
        setShareLink(`${baseUrl}/quiz/take/${id}`);

        // Fetch all responses for this quiz
        const { data: r, error: rErr } = await supabase
          .from("quiz_responses")
          .select("*")
          .eq("quiz_id", id)
          .order("created_at", { ascending: false });

        if (rErr) {
          setError(rErr.message);
        } else {
          setResponses(r ?? []);
        }
      } catch (err: any) {
        setError(err.message);
      } finally {
        setLoading(false);
      }
    })();
  }, [id]);

  const handleCopyLink = () => {
    navigator.clipboard.writeText(shareLink);
    alert("Quiz link copied to clipboard!");
  };

  const handleDeleteQuiz = async () => {
    if (!confirm("Are you sure you want to delete this quiz? This action cannot be undone.")) {
      return;
    }

    setIsDeleting(true);
    try {
      // Delete quiz responses first (due to foreign key constraint)
      const { error: respError } = await supabase.from("quiz_responses").delete().eq("quiz_id", id);
      if (respError) {
        setError(`Failed to delete responses: ${respError.message}`);
        setIsDeleting(false);
        return;
      }

      // Delete quiz questions
      const { error: qError } = await supabase.from("questions").delete().eq("quiz_id", id);
      if (qError) {
        setError(`Failed to delete questions: ${qError.message}`);
        setIsDeleting(false);
        return;
      }

      // Delete quiz
      const { error } = await supabase.from("quizzes").delete().eq("id", id);

      if (error) {
        setError(`Failed to delete quiz: ${error.message}`);
        setIsDeleting(false);
      } else {
        // Redirect to my-quizzes page
        router.push("/quiz/my-quizzes");
      }
    } catch (err: any) {
      setError(`Error deleting quiz: ${err.message}`);
      setIsDeleting(false);
    }
  };

  const calculateStats = () => {
    if (responses.length === 0) return { avg: 0, highest: 0, lowest: 0 };
    const scores = responses.map((r) => (r.score / r.total_questions) * 100);
    return {
      avg: (scores.reduce((a, b) => a + b, 0) / scores.length).toFixed(1),
      highest: Math.max(...scores).toFixed(1),
      lowest: Math.min(...scores).toFixed(1),
    };
  };

  const stats = calculateStats();

  if (loading) {
    return (
      <div className="min-h-screen bg-gray-50 pt-8 pb-16">
        <div className="max-w-5xl mx-auto px-4">
          <div className="text-lg text-black">Loading results...</div>
        </div>
      </div>
    );
  }

  if (error) {
    return (
      <div className="min-h-screen bg-gray-50 pt-8 pb-16">
        <div className="max-w-5xl mx-auto px-4">
          <div className="text-lg text-red-600">❌ Error: {error}</div>
        </div>
      </div>
    );
  }

  if (!quiz) {
    return (
      <div className="min-h-screen bg-gray-50 pt-8 pb-16">
        <div className="max-w-5xl mx-auto px-4">
          <div className="text-lg text-black">Quiz not found</div>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gray-50 pt-8 pb-16">
      <div className="max-w-5xl mx-auto px-4 space-y-8">
        {/* Header */}
        <div className="bg-white rounded-lg p-8 shadow-sm space-y-4">
          <div className="flex items-start justify-between">
            <div>
              <h1 className="text-3xl font-bold text-gray-900">{quiz.title}</h1>
              <p className="text-black mt-2">Quiz Results & Analytics</p>
            </div>
            <button
              onClick={handleDeleteQuiz}
              disabled={isDeleting}
              className="bg-red-600 hover:bg-red-700 disabled:bg-gray-400 text-white font-bold py-2 px-4 rounded-lg transition"
            >
              {isDeleting ? "Deleting..." : "🗑️ Delete Quiz"}
            </button>
          </div>
        </div>

        {/* Share Link Section */}
        <div className="bg-white border border-gray-300 rounded-lg p-6 space-y-3 shadow-sm">
        <h2 className="text-lg font-semibold text-gray-900">📤 Share This Quiz</h2>
        <div className="flex gap-3">
          <input
            type="text"
            readOnly
            value={shareLink}
            className="flex-1 px-4 py-2 border border-gray-300 rounded-lg bg-white text-black font-mono text-sm"
          />
          <button
            onClick={handleCopyLink}
            className="bg-blue-600 hover:bg-blue-700 text-white font-semibold px-4 py-2 rounded-lg transition"
          >
            Copy Link
          </button>
        </div>
        <p className="text-sm text-black">
          Share this link with your students to let them take the quiz
        </p>
        </div>

        {/* Statistics */}
        {responses.length > 0 && (
        <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
          <div className="bg-white border border-gray-300 rounded-lg p-4 space-y-2 shadow-sm">
            <p className="text-sm text-black font-medium">Total Responses</p>
            <p className="text-3xl font-bold text-blue-600">{responses.length}</p>
          </div>
          <div className="bg-white border border-gray-300 rounded-lg p-4 space-y-2 shadow-sm">
            <p className="text-sm text-black font-medium">Average Score</p>
            <p className="text-3xl font-bold text-gray-900">{stats.avg}%</p>
          </div>
          <div className="bg-white border border-gray-300 rounded-lg p-4 space-y-2 shadow-sm">
            <p className="text-sm text-black font-medium">Highest Score</p>
            <p className="text-3xl font-bold text-green-600">{stats.highest}%</p>
          </div>
          <div className="bg-white border border-gray-300 rounded-lg p-4 space-y-2 shadow-sm">
            <p className="text-sm text-black font-medium">Lowest Score</p>
            <p className="text-3xl font-bold text-orange-600">{stats.lowest}%</p>
          </div>
        </div>
        )}

        {/* Responses Table */}
        <div className="bg-white border border-gray-300 rounded-lg overflow-hidden shadow-sm">
        <div className="px-6 py-4 border-b border-gray-300 bg-gray-50">
          <h2 className="text-lg font-semibold text-gray-900">Responses ({responses.length})</h2>
        </div>

        {responses.length === 0 ? (
          <div className="px-6 py-12 text-center text-black">
            <p className="text-lg">No responses yet</p>
            <p className="text-sm text-black mt-2">
              Share the quiz link to start collecting responses
            </p>
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full">
              <thead className="bg-gray-50 border-b border-gray-300">
                <tr>
                  <th className="px-6 py-3 text-left text-xs font-semibold text-black">Name</th>
                  <th className="px-6 py-3 text-left text-xs font-semibold text-black">Email</th>
                  <th className="px-6 py-3 text-left text-xs font-semibold text-black">Score</th>
                  <th className="px-6 py-3 text-left text-xs font-semibold text-black">Percentage</th>
                  <th className="px-6 py-3 text-left text-xs font-semibold text-black">Submitted</th>
                  <th className="px-6 py-3 text-left text-xs font-semibold text-black">Action</th>
                </tr>
              </thead>
              <tbody>
                {responses.map((response) => {
                  const percentage = ((response.score / response.total_questions) * 100).toFixed(1);
                  return (
                    <tr
                      key={response.id}
                      className="border-b border-gray-300 hover:bg-gray-50 transition"
                    >
                      <td className="px-6 py-4 text-gray-900 font-medium">
                        {response.respondent_name}
                      </td>
                      <td className="px-6 py-4 text-black text-sm">
                        {response.respondent_email || "-"}
                      </td>
                      <td className="px-6 py-4">
                        <span className="font-semibold text-black">
                          {response.score}/{response.total_questions}
                        </span>
                      </td>
                      <td className="px-6 py-4">
                        <span
                          className={`inline-block px-3 py-1 rounded text-sm font-semibold ${
                            Number(percentage) >= 80
                              ? "bg-green-100 text-green-800"
                              : Number(percentage) >= 60
                              ? "bg-yellow-100 text-yellow-800"
                              : "bg-red-100 text-red-800"
                          }`}
                        >
                          {percentage}%
                        </span>
                      </td>
                      <td className="px-6 py-4 text-black text-sm">
                        {new Date(response.created_at).toLocaleDateString()}{" "}
                        {new Date(response.created_at).toLocaleTimeString([], {
                          hour: "2-digit",
                          minute: "2-digit",
                        })}
                      </td>
                      <td className="px-6 py-4">
                        <button
                          onClick={() => setSelectedResponse(response)}
                          className="text-blue-600 hover:text-blue-800 font-semibold text-sm transition"
                        >
                          View Details
                        </button>
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        )}
        </div>

        {/* Detail Modal */}
        {selectedResponse && (
        <div className="fixed inset-0 bg-black-900 bg-opacity-50 backdrop-blur-sm flex items-center justify-center p-4 z-50">
          <div className="bg-white rounded-lg max-w-2xl w-full max-h-[80vh] overflow-y-auto space-y-4 p-6 shadow-xl">
            <div className="flex items-center justify-between">
              <h3 className="text-2xl font-bold text-black">
                {selectedResponse.respondent_name}'s Responses
              </h3>
              <button
                onClick={() => setSelectedResponse(null)}
                className="text-gray-400 hover:text-gray-600 text-2xl transition"
              >
                ×
              </button>
            </div>

            <div className="bg-blue-50 rounded-lg p-4 space-y-2 border border-blue-200">
              <p className="text-sm text-black">
                <span className="font-semibold">Score:</span> {selectedResponse.score}/
                {selectedResponse.total_questions}
              </p>
              <p className="text-sm text-black">
                <span className="font-semibold">Percentage:</span>{" "}
                {((selectedResponse.score / selectedResponse.total_questions) * 100).toFixed(1)}%
              </p>
              <p className="text-sm text-black">
                <span className="font-semibold">Email:</span>{" "}
                {selectedResponse.respondent_email || "Not provided"}
              </p>
            </div>

            <div className="space-y-4">
              {selectedResponse.answers.map((answer, idx) => (
                <div key={idx} className="bg-white rounded-lg p-4 border border-gray-300 space-y-2">
                  <p className="font-semibold text-black">Question {idx + 1}</p>
                  <div
                    className={`p-3 rounded-lg text-sm font-medium ${
                      answer.is_correct
                        ? "bg-green-100 border-l-4 border-green-600 text-green-800"
                        : "bg-red-100 border-l-4 border-red-600 text-red-800"
                    }`}
                  >
                    <p>
                      <span className="font-semibold">
                        {answer.is_correct ? "✓ Correct" : "✗ Incorrect"}
                      </span>
                    </p>
                    <p className="mt-1 text-sm">
                      <span className="font-semibold">Selected:</span>{" "}
                      {answer.selected_index >= 0
                        ? `Option ${String.fromCharCode(65 + answer.selected_index)}`
                        : "Not answered"}
                    </p>
                    {!answer.is_correct && (
                      <p className="mt-1 text-sm">
                        <span className="font-semibold">Correct answer:</span> Option{" "}
                        {String.fromCharCode(65 + answer.correct_index)}
                      </p>
                    )}
                  </div>
                </div>
              ))}
            </div>

            <button
              onClick={() => setSelectedResponse(null)}
              className="w-full bg-blue-600 hover:bg-blue-700 text-white font-semibold py-2 px-4 rounded-lg transition"
            >
              Close
            </button>
          </div>
        </div>
        )}
      </div>
    </div>
  );
}
