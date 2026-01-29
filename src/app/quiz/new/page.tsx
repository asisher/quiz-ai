"use client";

import { useEffect, useState } from "react";
import { supabase } from "@/lib/supabaseClient";

export default function NewQuizPage() {
  const [title, setTitle] = useState("My Quiz");
  const [language, setLanguage] = useState<"he" | "en">("he");
  const [audience, setAudience] = useState("Grade 7-9");
  const [description, setDescription] = useState("");
  const [numQuestions, setNumQuestions] = useState<number>(5);
  const [msg, setMsg] = useState("");
  const [generated, setGenerated] = useState<any[] | null>(null);
  const [quizId, setQuizId] = useState<string | null>(null);

  const [userId, setUserId] = useState<string | null>(null);

  useEffect(() => {
    (async () => {
      const { data } = await supabase.auth.getUser();
      setUserId(data.user?.id ?? null);
    })();
  }, []);

  async function createQuiz() {
    if (!userId) {
      setMsg("❌ Please login first: /login");
      return;
    }

    setMsg("Creating...");
    const { data, error } = await supabase
      .from("quizzes")
      .insert({
        owner_id: userId,
        title,
        language,
        audience,
        settings_json: { language, audience },
      })
      .select("id")
      .single();

    if (error) setMsg(`❌ ${error.message}`);
    else setMsg(`✅ Created! quiz id: ${data.id}`);
    return data?.id ?? null;
  }

  async function generateWithAI() {
    setMsg("");
    setGenerated(null);
    setQuizId(null);
    // ensure quiz exists (create one if not)
    let id: string | null = null;
    setMsg("Creating (if needed)...");
    const created = await createQuiz();
    id = created;
    if (!id) {
      setMsg("❌ Could not create quiz or retrieve id");
      return;
    }
    setQuizId(id);

    setMsg("Generating questions with AI...");
    try {
      const res = await fetch("/api/generate-quiz", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ quizId: id, description, language, audience, count: numQuestions }),
      });
      const json = await res.json();
      if (!res.ok) {
        setMsg(`❌ ${json?.error ?? 'Generation failed'}`);
        return;
      }

      setGenerated(json.inserted ?? []);
      setMsg(`✅ Generated ${Array.isArray(json.inserted) ? json.inserted.length : 0} questions`);
    } catch (err: any) {
      setMsg(`❌ ${err.message ?? String(err)}`);
    }
  }

  return (
    <div className="min-h-screen bg-gray-50 pt-8 pb-16">
      <div className="max-w-2xl mx-auto px-4 space-y-6">
        <div className="bg-white rounded-lg p-8 shadow-sm space-y-6">
          <div>
            <h1 className="text-4xl font-bold text-gray-900">Create a New Quiz</h1>
            <p className="text-black mt-2">Let AI generate questions for you</p>
          </div>
          <div className="space-y-2">
            <label className="block text-sm font-bold text-black">📝 Quiz Title</label>
            <input 
              className="w-full border border-gray-300 rounded-lg p-3 focus:ring-2 focus:ring-blue-500 focus:border-transparent text-lg text-black" 
              value={title} 
              onChange={(e) => setTitle(e.target.value)} 
              placeholder="e.g., My Awesome Quiz"
            />
          </div>

          <div className="grid md:grid-cols-2 gap-4">
            <div className="space-y-2">
              <label className="block text-sm font-bold text-black">🌐 Language</label>
              <select 
                className="w-full border border-gray-300 rounded-lg p-3 focus:ring-2 focus:ring-blue-500 focus:border-transparent text-lg text-black" 
                value={language} 
                onChange={(e) => setLanguage(e.target.value as any)}
              >
                <option value="he">🇮🇱 Hebrew</option>
                <option value="en">🇬🇧 English</option>
              </select>
            </div>

            <div className="space-y-2">
              <label className="block text-sm font-bold text-black">👥 Audience</label>
              <input 
                className="w-full border border-gray-300 rounded-lg p-3 focus:ring-2 focus:ring-blue-500 focus:border-transparent text-lg text-black" 
                value={audience} 
                onChange={(e) => setAudience(e.target.value)} 
                placeholder="e.g., Grade 7-9"
              />
            </div>
          </div>

          <div className="space-y-2">
            <label className="block text-sm font-bold text-black">📖 Description</label>
            <textarea 
              className="w-full border border-gray-300 rounded-lg p-3 focus:ring-2 focus:ring-blue-500 focus:border-transparent text-lg text-black" 
              rows={4} 
              value={description} 
              onChange={(e) => setDescription(e.target.value)} 
              placeholder="What should the quiz be about?"
            />
          </div>

          <div className="flex items-center gap-3 bg-blue-50 p-4 rounded-lg border border-blue-200">
            <label className="text-sm font-bold text-black">❓ Number of Questions:</label>
            <input 
              type="number" 
              min={1} 
              max={50} 
              className="w-20 border border-gray-300 rounded-lg p-2 text-lg font-bold text-center text-black" 
              value={numQuestions} 
              onChange={(e) => setNumQuestions(parseInt(e.target.value || '0'))} 
            />
          </div>

          <button 
            className="w-full bg-blue-600 hover:bg-blue-700 text-white font-bold py-3 px-6 rounded-lg transition duration-200 shadow-md hover:shadow-lg text-lg" 
            onClick={generateWithAI}
          >
            🤖 Generate with AI
          </button>

          {msg && (
            <div className={`p-4 rounded-lg text-lg font-semibold ${
              msg.includes('✅') 
                ? 'bg-green-100 text-green-800 border border-green-300' 
                : msg.includes('❌')
                ? 'bg-red-100 text-red-800 border border-red-300'
                : 'bg-blue-100 text-blue-800 border border-blue-300'
            }`}>
              {msg}
            </div>
          )}
        </div>

        {generated && (
          <div className="space-y-4 bg-white border border-gray-300 rounded-lg p-8">
          <div className="flex items-center justify-between">
            <h3 className="text-2xl font-bold text-gray-900">🎯 Generated Questions</h3>
            {quizId && (
              <a 
                href={`/quiz/${quizId}`} 
                className="bg-blue-600 hover:bg-blue-700 text-white font-bold text-sm rounded px-4 py-2 hover:shadow-lg transition"
              >
                View Full Quiz →
              </a>
            )}
          </div>
            {quizId && (
              <div className="text-sm bg-gray-50 p-3 rounded border border-gray-300">
                <span className="font-bold text-black">Quiz ID:</span> 
                <code className="bg-white px-2 py-1 rounded ml-2 font-mono font-bold">{quizId}</code>
              </div>
            )}
            {generated.map((q: any, i: number) => (
              <div key={i} className="border-l-4 border-blue-600 rounded p-4 bg-gray-50">
                <div className="font-bold text-lg text-gray-800 mb-2">❓ {q.position}. {q.prompt}</div>
                {q.choices && (
                  <ul className="space-y-2">
                    {q.choices.map((c: string, idx: number) => (
                      <li key={idx} className={`p-2 rounded ${q.correct_index === idx ? 'bg-green-100 font-bold text-green-800 border-l-4 border-green-600' : 'bg-white text-black'}`}>
                        {String.fromCharCode(65 + idx)}) {c}
                      </li>
                    ))}
                  </ul>
                )}
              </div>
            ))}
        </div>
        )}

        <div className="text-sm text-black bg-white p-4 rounded-lg border border-gray-300">
          <strong>💡 Tip:</strong> If it says "Please login first", go to <code className="bg-gray-100 px-2 py-1 rounded">/login</code> and sign in.
      </div>
      </div>
    </div>
  );
}
