type Result = {
  _id: string;
  quizId: string;
  quizTitle: string;
  studentName?: string;
  score: number;
  totalMarks?: number;
  totalQuestions: number;
  status?: "pending" | "graded";
  createdAt: string;
};

async function getResults(): Promise<Result[]> {
  try {
    const baseUrl =
      process.env.NEXT_PUBLIC_BASE_URL || "http://localhost:3000";

    const res = await fetch(`${baseUrl}/api/results`, {
      cache: "no-store",
    });

    const data = await res.json();

    if (!res.ok || !Array.isArray(data)) {
      console.log("Failed to fetch results:", data);
      return [];
    }

    return data;
  } catch (error) {
    console.log("Results fetch error:", error);
    return [];
  }
}

function formatDate(dateValue: string) {
  const date = new Date(dateValue);

  if (Number.isNaN(date.getTime())) {
    return "Unknown date";
  }

  return date.toISOString().slice(0, 10);
}

export default async function ResultsPage() {
  const results = await getResults();

  const totalAttempts = results.length;

  const pendingCount = results.filter((result) => {
    return result.status === "pending";
  }).length;

  const gradedResults = results.filter((result) => {
    return result.status === "graded" || !result.status;
  });

  const gradedCount = gradedResults.length;

  const averageScore =
    gradedCount > 0
      ? Math.round(
          gradedResults.reduce((sum, result) => {
            const total = result.totalMarks || result.totalQuestions || 1;
            return sum + (result.score / total) * 100;
          }, 0) / gradedCount
        )
      : 0;

  return (
    <main className="min-h-screen soft-grid px-6 py-10">
      <section className="max-w-7xl mx-auto">
        <div className="quote-card rounded-[2rem] p-8 md:p-10 shadow-2xl mb-8">
          <div className="flex flex-col lg:flex-row lg:items-end lg:justify-between gap-8">
            <div>
              <p className="text-[#f6d98b] uppercase tracking-[0.25em] text-sm font-black mb-4">
                Results Dashboard
              </p>

              <h1 className="text-5xl md:text-6xl font-black leading-tight mb-4">
                Track progress.
                <span className="block">Celebrate improvement.</span>
              </h1>

              <p className="text-white/80 text-lg max-w-2xl leading-8">
                View submitted quizzes, grading status, scores, and student
                performance in one clean dashboard.
              </p>
            </div>

            <div className="bg-white/15 border border-white/20 rounded-3xl p-6 max-w-md">
              <p className="text-sm uppercase tracking-[0.22em] text-[#f6d98b] font-black mb-3">
                Motivation
              </p>

              <p className="text-2xl font-black leading-snug">
                “Every result is feedback. Every feedback is a step forward.”
              </p>
            </div>
          </div>
        </div>

        <section className="grid md:grid-cols-4 gap-6 mb-8">
          <div className="card-premium p-6 rounded-3xl">
            <p className="text-[#6f1d2f] font-black mb-2">Total Attempts</p>
            <h2 className="text-5xl font-black">{totalAttempts}</h2>
          </div>

          <div className="card-premium p-6 rounded-3xl">
            <p className="text-[#6f1d2f] font-black mb-2">Pending Review</p>
            <h2 className="text-5xl font-black text-[#9a6a00]">
              {pendingCount}
            </h2>
          </div>

          <div className="card-premium p-6 rounded-3xl">
            <p className="text-[#6f1d2f] font-black mb-2">Graded</p>
            <h2 className="text-5xl font-black text-green-700">
              {gradedCount}
            </h2>
          </div>

          <div className="card-premium p-6 rounded-3xl">
            <p className="text-[#6f1d2f] font-black mb-2">Average Score</p>
            <h2 className="text-5xl font-black">{averageScore}%</h2>
          </div>
        </section>

        <section className="card-premium rounded-[2rem] overflow-hidden">
          <div className="p-6 md:p-8 border-b border-[#6f1d2f]/10 flex flex-col md:flex-row md:items-center md:justify-between gap-4">
            <div>
              <h2 className="text-4xl font-black mb-2">Recent Attempts</h2>

              <p className="text-[#5c4b51]">
                Pending submissions need teacher grading before final marks are
                shown.
              </p>
            </div>

            <div className="rounded-2xl bg-[#f5e7ea] px-5 py-3 font-black text-[#6f1d2f]">
              MongoDB Records
            </div>
          </div>

          {results.length === 0 ? (
            <div className="p-8 text-center">
              <h3 className="text-3xl font-black mb-3">No results yet</h3>

              <p className="text-[#5c4b51]">
                Once students submit quizzes, their attempts will appear here.
              </p>
            </div>
          ) : (
            <div className="overflow-x-auto">
              <table className="w-full text-left min-w-[900px]">
                <thead className="bg-[#f5e7ea]">
                  <tr>
                    <th className="p-5 text-xs uppercase tracking-[0.18em] text-[#6f1d2f]">
                      Student
                    </th>
                    <th className="p-5 text-xs uppercase tracking-[0.18em] text-[#6f1d2f]">
                      Quiz
                    </th>
                    <th className="p-5 text-xs uppercase tracking-[0.18em] text-[#6f1d2f]">
                      Score
                    </th>
                    <th className="p-5 text-xs uppercase tracking-[0.18em] text-[#6f1d2f]">
                      Percentage
                    </th>
                    <th className="p-5 text-xs uppercase tracking-[0.18em] text-[#6f1d2f]">
                      Status
                    </th>
                    <th className="p-5 text-xs uppercase tracking-[0.18em] text-[#6f1d2f]">
                      Date
                    </th>
                  </tr>
                </thead>

                <tbody>
                  {results.map((result) => {
                    const total =
                      result.totalMarks || result.totalQuestions || 1;

                    const isPending = result.status === "pending";

                    const percentage = Math.round(
                      (result.score / total) * 100
                    );

                    return (
                      <tr
                        key={result._id}
                        className="border-t border-[#6f1d2f]/10 hover:bg-[#fffaf3]"
                      >
                        <td className="p-5 font-bold">
                          {result.studentName || "Unknown Student"}
                        </td>

                        <td className="p-5 font-black text-[#241316]">
                          {result.quizTitle}
                        </td>

                        <td className="p-5">
                          {isPending
                            ? "Waiting for grading"
                            : `${result.score}/${total}`}
                        </td>

                        <td className="p-5">
                          {isPending ? "-" : `${percentage}%`}
                        </td>

                        <td className="p-5">
                          <span
                            className={`px-4 py-2 rounded-full text-sm font-black ${
                              isPending
                                ? "bg-[#fff3cf] text-[#9a6a00]"
                                : "bg-green-100 text-green-700"
                            }`}
                          >
                            {isPending ? "Pending" : "Graded"}
                          </span>
                        </td>

                        <td className="p-5 text-[#5c4b51]">
                          {formatDate(result.createdAt)}
                        </td>
                      </tr>
                    );
                  })}
                </tbody>
              </table>
            </div>
          )}
        </section>
      </section>
    </main>
  );
}