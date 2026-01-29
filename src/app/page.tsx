import Link from "next/link";

export default function Home() {
  return (
    <div className="min-h-screen bg-gray-50">
      <div className="max-w-6xl mx-auto px-4 py-12 space-y-16">
        {/* Hero Section */}
        <div className="text-center space-y-6 pt-8">
          <div className="text-7xl">🎓</div>
          <h1 className="text-5xl sm:text-6xl font-bold text-gray-900">
            Create Amazing Quizzes with AI
          </h1>
          <p className="text-xl sm:text-2xl text-gray-600 max-w-2xl mx-auto">
            Generate interactive quizzes in seconds and share them with your friends!
          </p>
        </div>

        {/* CTA Buttons */}
        <div className="flex flex-col sm:flex-row gap-4 justify-center">
          <Link
            href="/quiz/new"
            className="bg-blue-600 hover:bg-blue-700 text-white font-bold py-4 px-8 rounded-lg text-lg shadow-md hover:shadow-lg transition-all"
          >
            ✨ Create Quiz
          </Link>
        </div>

        {/* Features Grid */}
        <div className="grid md:grid-cols-3 gap-6">
          <div className="bg-white rounded-lg p-8 shadow-sm hover:shadow-md transition-all">
            <div className="text-5xl mb-4">⚡</div>
            <h3 className="text-xl font-bold text-gray-900 mb-3">Quick & Easy</h3>
            <p className="text-gray-600 mb-4">Create quizzes in seconds using AI technology</p>
            <Link
              href="/quiz/new"
              className="inline-block bg-blue-600 hover:bg-blue-700 text-white font-bold py-2 px-4 rounded-lg text-sm transition-all"
            >
              Create Now →
            </Link>
          </div>

          <div className="bg-white rounded-lg p-8 shadow-sm hover:shadow-md transition-all">
            <div className="text-5xl mb-4">📊</div>
            <h3 className="text-xl font-bold text-gray-900 mb-3">Track Results</h3>
            <p className="text-gray-600 mb-4">See detailed scores and answer breakdown</p>
            <Link
              href="/quiz/my-quizzes"
              className="inline-block bg-blue-600 hover:bg-blue-700 text-white font-bold py-2 px-4 rounded-lg text-sm transition-all"
            >
              My Quizzes →
            </Link>
          </div>

          <div className="bg-white rounded-lg p-8 shadow-sm hover:shadow-md transition-all">
            <div className="text-5xl mb-4">🔗</div>
            <h3 className="text-xl font-bold text-gray-900 mb-3">Easy Share</h3>
            <p className="text-gray-600">Share quiz links with anyone, anywhere</p>
          </div>
        </div>

        {/* How It Works */}
        <div className="bg-white rounded-lg shadow-sm p-8 space-y-4">
          <h2 className="text-3xl font-bold text-gray-900 text-center mb-8">How It Works</h2>
          <ol className="space-y-4 text-lg text-gray-700">
            <li className="flex items-start gap-4">
              <span className="text-2xl font-bold text-blue-600 flex-shrink-0">1</span>
              <div>
                <strong>Create a Quiz</strong> - Describe what you want to quiz about
              </div>
            </li>
            <li className="flex items-start gap-4">
              <span className="text-2xl font-bold text-blue-600 flex-shrink-0">2</span>
              <div>
                <strong>Share the Link</strong> - Copy and send to friends
              </div>
            </li>
            <li className="flex items-start gap-4">
              <span className="text-2xl font-bold text-blue-600 flex-shrink-0">3</span>
              <div>
                <strong>View Results</strong> - See all scores and detailed answers
              </div>
            </li>
          </ol>
        </div>
      </div>
    </div>
  );
}
