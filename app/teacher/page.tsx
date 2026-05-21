"use client";

import Link from "next/link";
import { useEffect, useState } from "react";
import ProtectedRoute from "@/components/ProtectedRoute";

type Result = {
  _id: string;
  quizTitle: string;
  studentName?: string;
  score: number;
  totalMarks: number;
  status: "pending" | "graded";
};

export default function TeacherDashboard() {
  const [pendingResults, setPendingResults] = useState<Result[]>([]);
  const [allResults, setAllResults] = useState<Result[]>([]);
  const [loadingResults, setLoadingResults] = useState(true);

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
            setAllResults(data);
            setPendingResults(
              data.filter((result: Result) => result.status === "pending")
            );
          } else {
            setAllResults([]);
            setPendingResults([]);
          }
        } catch {
          if (!cancelled) {
            setAllResults([]);
            setPendingResults([]);
          }
        } finally {
          if (!cancelled) {
            setLoadingResults(false);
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

  const gradedResults = allResults.filter((result) => {
    return result.status === "graded";
  });

  const gradedCount = gradedResults.length;

  const averageScore =
    gradedCount > 0
      ? Math.round(
          gradedResults.reduce((sum, result) => {
            const total = result.totalMarks || 1;
            return sum + (result.score / total) * 100;
          }, 0) / gradedCount
        )
      : 0;

  return (
    <ProtectedRoute allowedRoles={["teacher"]}>
      <main className="min-h-screen soft-grid px-6 py-10">
        <section className="max-w-7xl mx-auto">
          <div className="quote-card rounded-[2rem] p-8 md:p-10 shadow-2xl mb-8">
            <div className="flex flex-col lg:flex-row lg:items-end lg:justify-between gap-8">
              <div>
                <p className="text-[#f6d98b] uppercase tracking-[0.25em] text-sm font-black mb-4">
                  Teacher Workspace
                </p>

                <h1 className="text-5xl md:text-6xl font-black leading-tight mb-4">
                  Guide every learner.
                  <span className="block">Grade with purpose.</span>
                </h1>

                <p className="text-white/80 text-lg max-w-2xl leading-8">
                  Create quizzes, manage classroom submissions, review long
                  answers, and give feedback students can actually use.
                </p>
              </div>

              <div className="bg-white/15 border border-white/20 rounded-3xl p-6 max-w-md">
                <p className="text-sm uppercase tracking-[0.22em] text-[#f6d98b] font-black mb-3">
                  Teacher Note
                </p>

                <p className="text-2xl font-black leading-snug">
                  “Feedback turns answers into understanding.”
                </p>
              </div>
            </div>
          </div>

          <section className="grid md:grid-cols-4 gap-6 mb-8">
            <div className="card-premium p-6 rounded-3xl">
              <p className="text-[#6f1d2f] font-black mb-2">
                Total Submissions
              </p>

              <h2 className="text-5xl font-black">
                {loadingResults ? "..." : allResults.length}
              </h2>
            </div>

            <div className="card-premium p-6 rounded-3xl">
              <p className="text-[#9a6a00] font-black mb-2">Needs Grading</p>

              <h2 className="text-5xl font-black text-[#9a6a00]">
                {loadingResults ? "..." : pendingResults.length}
              </h2>
            </div>

            <div className="card-premium p-6 rounded-3xl">
              <p className="text-[#137a3d] font-black mb-2">Graded</p>

              <h2 className="text-5xl font-black text-[#137a3d]">
                {loadingResults ? "..." : gradedCount}
              </h2>
            </div>

            <div className="card-premium p-6 rounded-3xl">
              <p className="text-[#6f1d2f] font-black mb-2">Average Score</p>

              <h2 className="text-5xl font-black">
                {loadingResults ? "..." : `${averageScore}%`}
              </h2>
            </div>
          </section>

          {pendingResults.length > 0 && (
            <section className="rounded-[2rem] border border-[#c79a3b]/40 bg-[#fff3cf] p-8 mb-8 shadow-lg">
              <div className="flex flex-col lg:flex-row lg:items-center lg:justify-between gap-6">
                <div>
                  <p className="text-[#9a6a00] uppercase tracking-[0.2em] text-sm font-black mb-3">
                    Action Needed
                  </p>

                  <h2 className="text-4xl font-black mb-3 text-[#241316]">
                    {pendingResults.length} submission
                    {pendingResults.length === 1 ? "" : "s"} need grading
                  </h2>

                  <p className="text-[#5c4b51] text-lg max-w-2xl leading-8">
                    Students have submitted quizzes with answers that may need
                    teacher review. Grade them and add feedback so students can
                    see their final result.
                  </p>
                </div>

                <Link
                  href="/teacher/grade"
                  className="btn-burgundy px-8 py-4 rounded-2xl font-black text-center"
                >
                  Grade Submissions
                </Link>
              </div>
            </section>
          )}

          <div className="grid md:grid-cols-3 gap-6 mb-8">
            <Link
              href="/teacher/ai"
              className="card-premium p-8 rounded-[2rem] hover:-translate-y-1 transition"
            >
              <div className="h-12 w-12 rounded-2xl bg-[#6f1d2f] text-white grid place-items-center font-black mb-5">
                AI
              </div>

              <h2 className="text-3xl font-black mb-3">
                AI Teaching Assistant
              </h2>

              <p className="text-[#5c4b51] leading-7">
                Generate quiz questions, lesson summaries, flashcards, answer
                explanations, and classroom activities using AI.
              </p>
            </Link>

            <Link
              href="/teacher/classrooms"
              className="card-premium p-8 rounded-[2rem] hover:-translate-y-1 transition"
            >
              <div className="h-12 w-12 rounded-2xl bg-[#6f1d2f] text-white grid place-items-center font-black mb-5">
                C
              </div>

              <h2 className="text-3xl font-black mb-3">Classrooms</h2>

              <p className="text-[#5c4b51] leading-7">
                Create classroom codes, group students by course, share updates,
                and manage class discussions.
              </p>
            </Link>

            <Link
              href="/create"
              className="card-premium p-8 rounded-[2rem] hover:-translate-y-1 transition"
            >
              <div className="h-12 w-12 rounded-2xl bg-[#6f1d2f] text-white grid place-items-center font-black mb-5">
                +
              </div>

              <h2 className="text-3xl font-black mb-3">Create Quiz</h2>

              <p className="text-[#5c4b51] leading-7">
                Build quizzes with single-choice, multiple-correct, short
                answer, long answer, marks, and join codes.
              </p>
            </Link>

            <Link
              href="/quizzes"
              className="card-premium p-8 rounded-[2rem] hover:-translate-y-1 transition"
            >
              <div className="h-12 w-12 rounded-2xl bg-[#6f1d2f] text-white grid place-items-center font-black mb-5">
                Q
              </div>

              <h2 className="text-3xl font-black mb-3">Manage Quizzes</h2>

              <p className="text-[#5c4b51] leading-7">
                View quiz codes, edit questions, delete old quizzes, and share
                classroom join codes with students.
              </p>
            </Link>

            <Link
              href="/results"
              className="card-premium p-8 rounded-[2rem] hover:-translate-y-1 transition"
            >
              <div className="h-12 w-12 rounded-2xl bg-[#6f1d2f] text-white grid place-items-center font-black mb-5">
                %
              </div>

              <h2 className="text-3xl font-black mb-3">Results Dashboard</h2>

              <p className="text-[#5c4b51] leading-7">
                Track student performance, graded attempts, pending submissions,
                and classroom progress.
              </p>
            </Link>

            <Link
              href="/teacher/grade"
              className="card-premium p-8 rounded-[2rem] hover:-translate-y-1 transition"
            >
              <div className="h-12 w-12 rounded-2xl bg-[#6f1d2f] text-white grid place-items-center font-black mb-5">
                ✓
              </div>

              <h2 className="text-3xl font-black mb-3">Grade Queue</h2>

              <p className="text-[#5c4b51] leading-7">
                Review pending submissions, award marks for long answers, and
                give personalized feedback.
              </p>
            </Link>
          </div>

          <section className="card-premium rounded-[2rem] overflow-hidden">
            <div className="p-6 md:p-8 border-b border-[#6f1d2f]/10 flex flex-col md:flex-row md:items-center md:justify-between gap-4">
              <div>
                <h2 className="text-4xl font-black">Recent Submissions</h2>

                <p className="text-[#5c4b51] mt-2">
                  Quickly review the latest student activity.
                </p>
              </div>

              <Link
                href="/teacher/grade"
                className="btn-cream px-5 py-3 rounded-2xl font-black"
              >
                Open grading queue
              </Link>
            </div>

            {loadingResults ? (
              <p className="p-8 text-[#5c4b51]">Loading submissions...</p>
            ) : allResults.length === 0 ? (
              <div className="p-8">
                <div className="rounded-3xl bg-[#fffaf3] border border-[#6f1d2f]/10 p-8 text-center">
                  <h3 className="text-3xl font-black mb-3">
                    No submissions yet
                  </h3>

                  <p className="text-[#5c4b51] mb-6">
                    Create a quiz and share its join code with students.
                  </p>

                  <Link
                    href="/create"
                    className="text-[#6f1d2f] font-black hover:underline"
                  >
                    Create your first quiz
                  </Link>
                </div>
              </div>
            ) : (
              <div className="overflow-x-auto">
                <table className="w-full text-left min-w-[800px]">
                  <thead className="bg-[#f5e7ea] text-[#4a0f1d]">
                    <tr>
                      <th className="p-5">Student</th>
                      <th className="p-5">Quiz</th>
                      <th className="p-5">Score</th>
                      <th className="p-5">Status</th>
                      <th className="p-5">Action</th>
                    </tr>
                  </thead>

                  <tbody>
                    {allResults.slice(0, 6).map((result) => {
                      const total = result.totalMarks || 1;
                      const percentage = Math.round(
                        (result.score / total) * 100
                      );

                      const isGraded = result.status === "graded";

                      return (
                        <tr
                          key={result._id}
                          className="border-t border-[#6f1d2f]/10 hover:bg-[#fffaf3]"
                        >
                          <td className="p-5 font-black">
                            {result.studentName || "Unknown Student"}
                          </td>

                          <td className="p-5">{result.quizTitle}</td>

                          <td className="p-5">
                            {isGraded ? (
                              <div>
                                <p className="font-black">
                                  {result.score}/{total}
                                </p>

                                <p className="text-sm text-[#5c4b51]">
                                  {percentage}%
                                </p>
                              </div>
                            ) : (
                              <span className="text-[#9a6a00] font-bold">
                                Waiting for grading
                              </span>
                            )}
                          </td>

                          <td className="p-5">
                            <span
                              className={`px-4 py-2 rounded-full text-sm font-black ${
                                isGraded
                                  ? "bg-green-100 text-green-700"
                                  : "bg-[#fff3cf] text-[#9a6a00]"
                              }`}
                            >
                              {isGraded ? "Graded" : "Pending"}
                            </span>
                          </td>

                          <td className="p-5">
                            {isGraded ? (
                              <Link
                                href="/results"
                                className="text-[#6f1d2f] font-black hover:underline"
                              >
                                View
                              </Link>
                            ) : (
                              <Link
                                href="/teacher/grade"
                                className="text-[#6f1d2f] font-black hover:underline"
                              >
                                Grade Now
                              </Link>
                            )}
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
    </ProtectedRoute>
  );
}