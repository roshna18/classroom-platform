import Link from "next/link";
import QuizSearchList from "@/components/QuizSearchList";

type Quiz = {
  _id: string;
  title: string;
  description?: string;
  joinCode?: string;
  totalMarks?: number;
  questions: unknown[];
};

async function getQuizzes(): Promise<Quiz[]> {
  try {
    const baseUrl =
      process.env.NEXT_PUBLIC_BASE_URL || "http://localhost:3000";

    const res = await fetch(`${baseUrl}/api/quizzes`, {
      cache: "no-store",
    });

    const data = await res.json();

    if (!res.ok) {
      console.log("Failed to fetch quizzes:", data);
      return [];
    }

    if (!Array.isArray(data)) {
      console.log("Quizzes API did not return array:", data);
      return [];
    }

    return data;
  } catch (error) {
    console.log("Quizzes fetch error:", error);
    return [];
  }
}

export default async function QuizzesPage() {
  const quizzes = await getQuizzes();

  const totalQuestions = quizzes.reduce((sum, quiz) => {
    return sum + quiz.questions.length;
  }, 0);

  const totalMarks = quizzes.reduce((sum, quiz) => {
    return sum + (quiz.totalMarks || quiz.questions.length || 0);
  }, 0);

  return (
    <main className="min-h-screen soft-grid px-6 py-10">
      <section className="max-w-7xl mx-auto">
        <div className="quote-card rounded-[2rem] p-8 md:p-10 shadow-2xl mb-8">
          <div className="flex flex-col lg:flex-row lg:items-end lg:justify-between gap-8">
            <div>
              <p className="text-[#f6d98b] uppercase tracking-[0.25em] text-sm font-black mb-4">
                Quiz Library
              </p>

              <h1 className="text-5xl md:text-6xl font-black leading-tight mb-4">
                Find the right quiz.
                <span className="block">Start learning faster.</span>
              </h1>

              <p className="text-white/80 text-lg max-w-2xl leading-8">
                Browse available quizzes, search by title or description, copy
                join codes, and manage classroom assessments from one place.
              </p>
            </div>

            <div className="bg-white/15 border border-white/20 rounded-3xl p-6 max-w-md">
              <p className="text-sm uppercase tracking-[0.22em] text-[#f6d98b] font-black mb-3">
                Learning Reminder
              </p>

              <p className="text-2xl font-black leading-snug">
                “A quiz is not the end — it is feedback for the next step.”
              </p>
            </div>
          </div>
        </div>

        <section className="grid md:grid-cols-3 gap-6 mb-8">
          <div className="card-premium p-6 rounded-3xl">
            <p className="text-[#6f1d2f] font-black mb-2">Total Quizzes</p>
            <h2 className="text-5xl font-black">{quizzes.length}</h2>
          </div>

          <div className="card-premium p-6 rounded-3xl">
            <p className="text-[#6f1d2f] font-black mb-2">Total Questions</p>
            <h2 className="text-5xl font-black">{totalQuestions}</h2>
          </div>

          <div className="card-premium p-6 rounded-3xl">
            <p className="text-[#6f1d2f] font-black mb-2">Total Marks</p>
            <h2 className="text-5xl font-black">{totalMarks}</h2>
          </div>
        </section>

        {quizzes.length === 0 ? (
          <div className="card-premium p-8 rounded-[2rem] text-center">
            <h2 className="text-4xl font-black mb-3">No quizzes yet</h2>

            <p className="text-[#5c4b51] text-lg mb-6">
              Once a teacher creates a quiz, it will appear here with its join
              code.
            </p>

            <Link
              href="/create"
              className="btn-burgundy px-8 py-4 rounded-2xl font-black inline-block"
            >
              Create First Quiz
            </Link>
          </div>
        ) : (
          <QuizSearchList quizzes={quizzes} />
        )}
      </section>
    </main>
  );
}