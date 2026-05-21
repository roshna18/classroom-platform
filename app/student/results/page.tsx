"use client";

import Link from "next/link";
import { useEffect, useState } from "react";
import ProtectedRoute from "@/components/ProtectedRoute";

type Result = {
  _id: string;
  quizTitle: string;
  score: number;
  totalMarks: number;
  totalQuestions: number;
  status: "pending" | "graded";
  createdAt: string;
};

function formatDate(dateValue: string) {
  const date = new Date(dateValue);

  if (Number.isNaN(date.getTime())) {
    return "Unknown date";
  }

  return date.toISOString().slice(0, 10);
}

export default function StudentResultsPage() {
  const [results, setResults] = useState<Result[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    let cancelled = false;

    const timer = window.setTimeout(() => {
      async function fetchResults() {
        try {
          const res = await fetch("/api/results", {
            cache: "no-store",
          });

          const data = await res.json();

          if (cancelled) {
            return;
          }

          if (res.ok && Array.isArray(data)) {
            setResults(data);
          } else {
            setResults([]);
          }
        } catch {
          if (!cancelled) {
            setResults([]);
          }
        } finally {
          if (!cancelled) {
            setLoading(false);
          }
        }
      }

      void fetchResults();
    }, 0);

    return () => {
      cancelled = true;
      window.clearTimeout(timer);
    };
  }, []);

  const gradedResults = results.filter((result) => {
    return result.status === "graded";
  });

  const pendingResults = results.filter((result) => {
    return result.status === "pending";
  });

  const averageScore =
    gradedResults.length > 0
      ? Math.round(
          gradedResults.reduce((sum, result) => {
            const total = result.totalMarks || result.totalQuestions || 1;
            return sum + (result.score / total) * 100;
          }, 0) / gradedResults.length
        )
      : 0;

  return (
    <ProtectedRoute allowedRoles={["student"]}>
      <main className="min-h-screen soft-grid px-6 py-10">
        <section className="max-w-7xl mx-auto">
          <div className="quote-card rounded-[2rem] p-8 md:p-10 shadow-2xl mb-8">
            <div className="flex flex-col lg:flex-row lg:items-end lg:justify-between gap-8">
              <div>
                <Link
                  href="/student"
                  className="text-[#f6d98b] font-black hover:underline inline-block mb-6"
                >
                  ← Back to Student Dashboard
                </Link>

                <p className="text-[#f6d98b] uppercase tracking-[0.25em] text-sm font-black mb-4">
                  My Results
                </p>

                <h1 className="text-5xl md:text-6xl font-black leading-tight mb-4">
                  Review your work.
                  <span className="block">Grow from feedback.</span>
                </h1>

                <p className="text-white/80 text-lg max-w-2xl leading-8">
                  See every submitted quiz, grading status, final score, and
                  teacher feedback.
                </p>
              </div>

              <div className="bg-white/15 border border-white/20 rounded-3xl p-6 max-w-md">
                <p className="text-sm uppercase tracking-[0.22em] text-[#f6d98b] font-black mb-3">
                  Motivation
                </p>

                <p className="text-2xl font-black leading-snug">
                  “Mistakes are proof that learning is happening.”
                </p>
              </div>
            </div>
          </div>

          <section className="grid md:grid-cols-4 gap-6 mb-8">
            <div className="card-premium p-6 rounded-3xl">
              <p className="text-[#6f1d2f] font-black mb-2">
                Total Submissions
              </p>
              <h2 className="text-5xl font-black">{results.length}</h2>
            </div>

            <div className="card-premium p-6 rounded-3xl">
              <p className="text-[#137a3d] font-black mb-2">Graded</p>
              <h2 className="text-5xl font-black text-[#137a3d]">
                {gradedResults.length}
              </h2>
            </div>

            <div className="card-premium p-6 rounded-3xl">
              <p className="text-[#9a6a00] font-black mb-2">Pending</p>
              <h2 className="text-5xl font-black text-[#9a6a00]">
                {pendingResults.length}
              </h2>
            </div>

            <div className="card-premium p-6 rounded-3xl">
              <p className="text-[#6f1d2f] font-black mb-2">Average Score</p>
              <h2 className="text-5xl font-black">{averageScore}%</h2>
            </div>
          </section>

          {loading ? (
            <section className="card-premium p-8 rounded-[2rem]">
              <p className="text-[#5c4b51]">Loading results...</p>
            </section>
          ) : results.length === 0 ? (
            <section className="card-premium p-8 rounded-[2rem] text-center">
              <h2 className="text-3xl font-black mb-3">No results yet</h2>

              <p className="text-[#5c4b51] mb-6">
                Submit your first quiz to see your results here.
              </p>

              <Link
                href="/student"
                className="btn-burgundy px-6 py-4 rounded-2xl font-black inline-block"
              >
                Join a Quiz
              </Link>
            </section>
          ) : (
            <section className="grid md:grid-cols-2 gap-6">
              {results.map((result) => {
                const total = result.totalMarks || result.totalQuestions || 1;
                const percentage = Math.round((result.score / total) * 100);
                const isGraded = result.status === "graded";

                return (
                  <div
                    key={result._id}
                    className="card-premium p-6 rounded-[2rem] hover:-translate-y-1 transition"
                  >
                    <div className="flex flex-col md:flex-row md:items-start md:justify-between gap-4 mb-5">
                      <div>
                        <p className="text-xs uppercase tracking-[0.22em] text-[#6f1d2f] font-black mb-2">
                          Submitted {formatDate(result.createdAt)}
                        </p>

                        <h2 className="text-3xl font-black leading-snug">
                          {result.quizTitle}
                        </h2>
                      </div>

                      <span
                        className={`h-fit px-4 py-2 rounded-full text-sm font-black ${
                          isGraded
                            ? "bg-green-100 text-green-700"
                            : "bg-[#fff3cf] text-[#9a6a00]"
                        }`}
                      >
                        {isGraded ? "Graded" : "Pending"}
                      </span>
                    </div>

                    {isGraded ? (
                      <div className="grid grid-cols-2 gap-4 mb-6">
                        <div className="bg-[#fffaf3] border border-[#6f1d2f]/10 p-5 rounded-2xl">
                          <p className="text-[#6f1d2f] font-black mb-1">
                            Score
                          </p>
                          <h3 className="text-4xl font-black">
                            {result.score}/{total}
                          </h3>
                        </div>

                        <div className="bg-green-50 border border-green-100 p-5 rounded-2xl">
                          <p className="text-green-700 font-black mb-1">
                            Percentage
                          </p>
                          <h3 className="text-4xl font-black text-green-700">
                            {percentage}%
                          </h3>
                        </div>
                      </div>
                    ) : (
                      <div className="bg-[#fff3cf] border border-[#c79a3b]/30 p-5 rounded-2xl mb-6">
                        <p className="text-[#9a6a00] font-black mb-1">
                          Waiting for teacher grading
                        </p>
                        <p className="text-[#5c4b51]">
                          Your final score and feedback will appear after your
                          teacher reviews the submission.
                        </p>
                      </div>
                    )}

                    <Link
                      href={`/student/results/${result._id}`}
                      className="btn-burgundy px-5 py-3 rounded-2xl font-black inline-block"
                    >
                      View Details
                    </Link>
                  </div>
                );
              })}
            </section>
          )}
        </section>
      </main>
    </ProtectedRoute>
  );
}