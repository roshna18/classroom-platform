"use client";

import Link from "next/link";
import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import ProtectedRoute from "@/components/ProtectedRoute";

type Result = {
  _id: string;
  quizTitle: string;
  score: number;
  totalMarks: number;
  status: "pending" | "graded";
};

export default function StudentDashboard() {
  const router = useRouter();

  const [quizJoinCode, setQuizJoinCode] = useState("");
  const [classroomCode, setClassroomCode] = useState("");

  const [results, setResults] = useState<Result[]>([]);
  const [joiningQuiz, setJoiningQuiz] = useState(false);
  const [joiningClassroom, setJoiningClassroom] = useState(false);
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

  async function handleJoinQuiz(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();

    if (!quizJoinCode.trim()) {
      alert("Enter quiz join code");
      return;
    }

    setJoiningQuiz(true);

    try {
      const res = await fetch("/api/quizzes/join", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({
          joinCode: quizJoinCode.trim().toUpperCase(),
        }),
      });

      const data = await res.json();

      if (!res.ok) {
        alert(data.message || "Invalid quiz code");
        return;
      }

      router.push(`/quiz/${data._id}`);
    } catch {
      alert("Something went wrong while joining quiz.");
    } finally {
      setJoiningQuiz(false);
    }
  }

  async function handleJoinClassroom(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();

    if (!classroomCode.trim()) {
      alert("Enter classroom code");
      return;
    }

    setJoiningClassroom(true);

    try {
      const res = await fetch("/api/classrooms/join", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({
          classroomCode: classroomCode.trim().toUpperCase(),
        }),
      });

      const data = await res.json();

      if (!res.ok) {
        alert(data.message || "Invalid classroom code");
        return;
      }

      const joinedClassroom = data.classroom;

      if (!joinedClassroom?._id) {
        alert("Joined classroom, but classroom id is missing.");
        router.push("/student/classrooms");
        return;
      }

      alert("Joined classroom successfully");
      router.push(`/student/classrooms/${joinedClassroom._id}`);
    } catch {
      alert("Something went wrong while joining classroom.");
    } finally {
      setJoiningClassroom(false);
    }
  }

  const gradedCount = results.filter((result) => {
    return result.status === "graded";
  }).length;

  const pendingCount = results.filter((result) => {
    return result.status === "pending";
  }).length;

  const averageScore =
    gradedCount > 0
      ? Math.round(
          results
            .filter((result) => {
              return result.status === "graded";
            })
            .reduce((sum, result) => {
              const total = result.totalMarks || 1;
              return sum + (result.score / total) * 100;
            }, 0) / gradedCount
        )
      : 0;

  return (
    <ProtectedRoute allowedRoles={["student"]}>
      <main className="min-h-screen soft-grid px-6 py-10">
        <section className="max-w-7xl mx-auto">
          <div className="quote-card rounded-[2rem] p-8 md:p-10 shadow-2xl mb-8">
            <div className="flex flex-col lg:flex-row lg:items-end lg:justify-between gap-8">
              <div>
                <p className="text-[#f6d98b] uppercase tracking-[0.25em] text-sm font-black mb-4">
                  Student Workspace
                </p>

                <h1 className="text-5xl md:text-6xl font-black leading-tight mb-4">
                  Keep learning.
                  <span className="block">Track every result.</span>
                </h1>

                <p className="text-white/80 text-lg max-w-2xl leading-8">
                  Join quizzes with teacher codes, submit your answers, ask AI
                  for doubts, revise with flashcards, and learn with your
                  classroom.
                </p>
              </div>

              <div className="bg-white/15 border border-white/20 rounded-3xl p-6 max-w-md">
                <p className="text-sm uppercase tracking-[0.22em] text-[#f6d98b] font-black mb-3">
                  Motivation
                </p>

                <p className="text-2xl font-black leading-snug">
                  “Every submitted answer is one step closer to mastery.”
                </p>
              </div>
            </div>
          </div>

          <div className="grid md:grid-cols-4 gap-6 mb-8">
            <div className="card-premium p-6 rounded-3xl">
              <p className="text-[#6f1d2f] font-black mb-2">
                Total Submissions
              </p>

              <h2 className="text-5xl font-black">
                {loadingResults ? "..." : results.length}
              </h2>
            </div>

            <div className="card-premium p-6 rounded-3xl">
              <p className="text-[#137a3d] font-black mb-2">Graded</p>

              <h2 className="text-5xl font-black text-[#137a3d]">
                {loadingResults ? "..." : gradedCount}
              </h2>
            </div>

            <div className="card-premium p-6 rounded-3xl">
              <p className="text-[#9a6a00] font-black mb-2">Pending</p>

              <h2 className="text-5xl font-black text-[#9a6a00]">
                {loadingResults ? "..." : pendingCount}
              </h2>
            </div>

            <div className="card-premium p-6 rounded-3xl">
              <p className="text-[#6f1d2f] font-black mb-2">Average</p>

              <h2 className="text-5xl font-black">
                {loadingResults ? "..." : `${averageScore}%`}
              </h2>
            </div>
          </div>

          <div className="grid md:grid-cols-3 gap-6 mb-8">
            <Link
              href="/student/ai"
              className="card-premium p-8 rounded-[2rem] hover:-translate-y-1 transition"
            >
              <div className="h-12 w-12 rounded-2xl bg-[#6f1d2f] text-white grid place-items-center font-black mb-5">
                AI
              </div>

              <h2 className="text-3xl font-black mb-3">AI Doubt Solver</h2>

              <p className="text-[#5c4b51] leading-7">
                Ask questions from any lesson, get simple explanations,
                examples, and step-by-step help while studying.
              </p>
            </Link>

            <Link
              href="/student/flashcards"
              className="card-premium p-8 rounded-[2rem] hover:-translate-y-1 transition"
            >
              <div className="h-12 w-12 rounded-2xl bg-[#6f1d2f] text-white grid place-items-center font-black mb-5">
                F
              </div>

              <h2 className="text-3xl font-black mb-3">Flashcards</h2>

              <p className="text-[#5c4b51] leading-7">
                Turn lesson notes into quick revision cards and practice key
                terms before quizzes.
              </p>
            </Link>

            <Link
              href="/student/classrooms"
              className="card-premium p-8 rounded-[2rem] hover:-translate-y-1 transition"
            >
              <div className="h-12 w-12 rounded-2xl bg-[#6f1d2f] text-white grid place-items-center font-black mb-5">
                C
              </div>

              <h2 className="text-3xl font-black mb-3">My Classrooms</h2>

              <p className="text-[#5c4b51] leading-7">
                Join a classroom with a course code, discuss doubts, see teacher
                updates, and learn with classmates.
              </p>
            </Link>
          </div>

          <div className="grid lg:grid-cols-2 gap-6 mb-8">
            <section id="join-quiz" className="card-premium p-8 rounded-[2rem]">
              <div className="mb-6">
                <h2 className="text-4xl font-black mb-2">Join a Quiz</h2>

                <p className="text-[#5c4b51] text-lg">
                  Enter the quiz code shared by your teacher.
                </p>
              </div>

              <form
                onSubmit={handleJoinQuiz}
                className="flex flex-col md:flex-row gap-4"
              >
                <input
                  className="flex-1 border border-[#6f1d2f]/20 bg-white/80 p-5 rounded-2xl text-lg uppercase tracking-[0.25em] outline-none focus:ring-4 focus:ring-[#6f1d2f]/15"
                  placeholder="QUIZ CODE"
                  value={quizJoinCode}
                  onChange={(e) =>
                    setQuizJoinCode(e.target.value.toUpperCase())
                  }
                />

                <button
                  disabled={joiningQuiz}
                  className="btn-burgundy px-8 py-5 rounded-2xl font-black transition disabled:opacity-60"
                >
                  {joiningQuiz ? "Joining..." : "Join Quiz"}
                </button>
              </form>
            </section>

            <section
              id="join-classroom"
              className="card-premium p-8 rounded-[2rem]"
            >
              <div className="mb-6">
                <h2 className="text-4xl font-black mb-2">Join a Classroom</h2>

                <p className="text-[#5c4b51] text-lg">
                  Enter the classroom code shared by your teacher.
                </p>
              </div>

              <form
                onSubmit={handleJoinClassroom}
                className="flex flex-col md:flex-row gap-4"
              >
                <input
                  className="flex-1 border border-[#6f1d2f]/20 bg-white/80 p-5 rounded-2xl text-lg uppercase tracking-[0.25em] outline-none focus:ring-4 focus:ring-[#6f1d2f]/15"
                  placeholder="CLASSROOM CODE"
                  value={classroomCode}
                  onChange={(e) =>
                    setClassroomCode(e.target.value.toUpperCase())
                  }
                />

                <button
                  disabled={joiningClassroom}
                  className="btn-cream px-8 py-5 rounded-2xl font-black transition disabled:opacity-60"
                >
                  {joiningClassroom ? "Joining..." : "Join Class"}
                </button>
              </form>
            </section>
          </div>

          <section className="card-premium rounded-[2rem] overflow-hidden">
            <div className="p-6 md:p-8 border-b border-[#6f1d2f]/10 flex flex-col md:flex-row md:items-center md:justify-between gap-4">
              <div>
                <h2 className="text-4xl font-black">My Submissions</h2>

                <p className="text-[#5c4b51] mt-2">
                  Review your attempts, grading status, and teacher feedback.
                </p>
              </div>

              <div className="flex flex-wrap gap-3">
                <Link
                  href="/student/results"
                  className="btn-cream px-5 py-3 rounded-2xl font-black"
                >
                  View all results
                </Link>

                <Link
                  href="/quizzes"
                  className="btn-burgundy px-5 py-3 rounded-2xl font-black"
                >
                  Browse quizzes
                </Link>
              </div>
            </div>

            {loadingResults ? (
              <p className="p-8 text-[#5c4b51]">Loading submissions...</p>
            ) : results.length === 0 ? (
              <div className="p-8">
                <div className="rounded-3xl bg-[#fffaf3] border border-[#6f1d2f]/10 p-8 text-center">
                  <h3 className="text-3xl font-black mb-3">
                    No submissions yet
                  </h3>

                  <p className="text-[#5c4b51] mb-6">
                    Join your first quiz using a teacher code.
                  </p>

                  <a href="#join-quiz" className="text-[#6f1d2f] font-black">
                    Use the join quiz box above
                  </a>
                </div>
              </div>
            ) : (
              <div className="overflow-x-auto">
                <table className="w-full text-left">
                  <thead className="bg-[#f5e7ea] text-[#4a0f1d]">
                    <tr>
                      <th className="p-5">Quiz</th>
                      <th className="p-5">Score</th>
                      <th className="p-5">Status</th>
                      <th className="p-5">Action</th>
                    </tr>
                  </thead>

                  <tbody>
                    {results.map((result) => {
                      const total = result.totalMarks || 1;
                      const percentage = Math.round(
                        (result.score / total) * 100
                      );

                      return (
                        <tr
                          key={result._id}
                          className="border-t border-[#6f1d2f]/10 hover:bg-[#fffaf3]"
                        >
                          <td className="p-5 font-black">
                            {result.quizTitle}
                          </td>

                          <td className="p-5">
                            {result.status === "graded" ? (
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
                                result.status === "graded"
                                  ? "bg-green-100 text-green-700"
                                  : "bg-yellow-100 text-yellow-700"
                              }`}
                            >
                              {result.status}
                            </span>
                          </td>

                          <td className="p-5">
                            <Link
                              href={`/student/results/${result._id}`}
                              className="text-[#6f1d2f] font-black hover:underline"
                            >
                              View Details
                            </Link>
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