"use client";

import Link from "next/link";
import { useEffect, useState } from "react";
import { useParams } from "next/navigation";
import ProtectedRoute from "@/components/ProtectedRoute";

type Answer = {
  questionId: string;
  questionText?: string;
  questionType: "single" | "multiple" | "short" | "long";
  selectedAnswer: string | string[];
  correctAnswer: string;
  correctAnswers: string[];
  isCorrect: boolean;
  awardedMarks: number;
  marks: number;
  teacherFeedback?: string;
};

type Result = {
  _id: string;
  quizTitle: string;
  score: number;
  totalMarks: number;
  totalQuestions: number;
  status: "pending" | "graded";
  answers: Answer[];
  createdAt: string;
};

function formatDate(dateValue: string) {
  const date = new Date(dateValue);

  if (Number.isNaN(date.getTime())) {
    return "Unknown date";
  }

  return date.toISOString().slice(0, 10);
}

function formatAnswer(answer: string | string[]) {
  if (Array.isArray(answer)) {
    return answer.length > 0 ? answer.join(", ") : "No answer";
  }

  return answer || "No answer";
}

function getExpectedAnswer(answer: Answer) {
  if (answer.correctAnswer) {
    return answer.correctAnswer;
  }

  if (answer.correctAnswers && answer.correctAnswers.length > 0) {
    return answer.correctAnswers.join(", ");
  }

  return "Teacher graded manually";
}

export default function StudentResultDetailsPage() {
  const params = useParams();
  const id = params.id as string;

  const [result, setResult] = useState<Result | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    let cancelled = false;

    const timer = window.setTimeout(() => {
      async function fetchResult() {
        try {
          const res = await fetch("/api/results", {
            cache: "no-store",
          });

          const data = await res.json();

          if (cancelled) {
            return;
          }

          if (res.ok && Array.isArray(data)) {
            const found = data.find((item: Result) => item._id === id);
            setResult(found || null);
          } else {
            setResult(null);
          }
        } catch {
          if (!cancelled) {
            setResult(null);
          }
        } finally {
          if (!cancelled) {
            setLoading(false);
          }
        }
      }

      void fetchResult();
    }, 0);

    return () => {
      cancelled = true;
      window.clearTimeout(timer);
    };
  }, [id]);

  if (loading) {
    return (
      <ProtectedRoute allowedRoles={["student"]}>
        <main className="min-h-screen soft-grid px-6 py-10">
          <section className="max-w-5xl mx-auto">
            <div className="card-premium rounded-[2rem] p-8">
              <p className="text-[#6f1d2f] font-black">Loading result...</p>
            </div>
          </section>
        </main>
      </ProtectedRoute>
    );
  }

  if (!result) {
    return (
      <ProtectedRoute allowedRoles={["student"]}>
        <main className="min-h-screen soft-grid px-6 py-10">
          <section className="max-w-5xl mx-auto">
            <div className="card-premium p-8 rounded-[2rem]">
              <h1 className="text-3xl font-black mb-3">Result not found</h1>

              <p className="text-[#5c4b51] mb-6">
                This result may have been removed or you may not have access to
                it.
              </p>

              <Link href="/student/results" className="btn-burgundy px-5 py-3 rounded-2xl font-black inline-block">
                Back to Results
              </Link>
            </div>
          </section>
        </main>
      </ProtectedRoute>
    );
  }

  const total = result.totalMarks || result.totalQuestions || 1;
  const percentage = Math.round((result.score / total) * 100);
  const isPending = result.status === "pending";

  return (
    <ProtectedRoute allowedRoles={["student"]}>
      <main className="min-h-screen soft-grid px-6 py-10">
        <section className="max-w-6xl mx-auto">
          <div className="quote-card rounded-[2rem] p-8 md:p-10 shadow-2xl mb-8">
            <Link href="/student/results" className="text-[#f6d98b] font-black hover:underline">
              ← Back to My Results
            </Link>

            <div className="mt-6 flex flex-col lg:flex-row lg:items-end lg:justify-between gap-8">
              <div>
                <p className="text-[#f6d98b] uppercase tracking-[0.25em] text-sm font-black mb-4">
                  Result Details
                </p>

                <h1 className="text-5xl md:text-6xl font-black leading-tight mb-4">
                  {result.quizTitle}
                </h1>

                <p className="text-white/80 text-lg">
                  Submitted on {formatDate(result.createdAt)}
                </p>
              </div>

              <div className="bg-white/15 border border-white/20 rounded-3xl p-6 max-w-md">
                <p className="text-sm uppercase tracking-[0.22em] text-[#f6d98b] font-black mb-3">
                  Reflection
                </p>

                <p className="text-2xl font-black leading-snug">
                  “Feedback turns effort into progress.”
                </p>
              </div>
            </div>
          </div>

          <section className="grid md:grid-cols-3 gap-6 mb-8">
            <div className="card-premium p-6 rounded-3xl">
              <p className="text-[#6f1d2f] font-black mb-2">Status</p>

              <h2
                className={`text-5xl font-black ${
                  isPending ? "text-[#9a6a00]" : "text-green-700"
                }`}
              >
                {isPending ? "Pending" : "Graded"}
              </h2>
            </div>

            <div className="card-premium p-6 rounded-3xl">
              <p className="text-[#6f1d2f] font-black mb-2">Score</p>

              <h2 className="text-5xl font-black">
                {isPending ? "—" : `${result.score}/${total}`}
              </h2>
            </div>

            <div className="card-premium p-6 rounded-3xl">
              <p className="text-[#6f1d2f] font-black mb-2">Percentage</p>

              <h2 className="text-5xl font-black">
                {isPending ? "—" : `${percentage}%`}
              </h2>
            </div>
          </section>

          {isPending && (
            <section className="rounded-[2rem] bg-[#fff3cf] border border-[#c79a3b]/30 p-6 mb-8">
              <h2 className="text-2xl font-black text-[#9a6a00] mb-2">
                Waiting for teacher grading
              </h2>

              <p className="text-[#5c4b51] leading-7">
                Your submission has been saved. Your final marks and feedback
                will appear here after your teacher reviews it.
              </p>
            </section>
          )}

          <section className="space-y-5">
            {result.answers.map((answer, index) => {
              const correctClass =
                answer.isCorrect || answer.awardedMarks === answer.marks
                  ? "bg-green-100 text-green-700"
                  : answer.awardedMarks > 0
                  ? "bg-[#fff3cf] text-[#9a6a00]"
                  : "bg-red-50 text-red-700";

              return (
                <div
                  key={`${answer.questionId}-${index}`}
                  className="card-premium p-6 md:p-8 rounded-[2rem]"
                >
                  <div className="flex flex-col md:flex-row md:items-start md:justify-between gap-4 mb-6">
                    <div>
                      <p className="text-xs uppercase tracking-[0.22em] text-[#6f1d2f] font-black mb-2">
                        Question {index + 1} • {answer.questionType}
                      </p>

                      <h2 className="text-2xl font-black leading-snug">
                        {answer.questionText || "Question text not saved"}
                      </h2>
                    </div>

                    <span className={`px-4 py-2 rounded-full text-sm font-black ${correctClass}`}>
                      {isPending
                        ? "Pending"
                        : `${answer.awardedMarks}/${answer.marks} marks`}
                    </span>
                  </div>

                  <div className="grid md:grid-cols-2 gap-4 mb-4">
                    <div className="bg-[#fffaf3] border border-[#6f1d2f]/10 p-5 rounded-2xl">
                      <p className="text-sm text-[#6f1d2f] font-black mb-2">
                        Your Answer
                      </p>

                      <p className="font-bold text-[#241316]">
                        {formatAnswer(answer.selectedAnswer)}
                      </p>
                    </div>

                    <div className="bg-green-50 border border-green-100 p-5 rounded-2xl">
                      <p className="text-sm text-green-700 font-black mb-2">
                        Correct / Expected Answer
                      </p>

                      <p className="font-bold text-[#241316]">
                        {getExpectedAnswer(answer)}
                      </p>
                    </div>
                  </div>

                  {answer.teacherFeedback ? (
                    <div className="bg-[#f5e7ea] border border-[#6f1d2f]/10 p-5 rounded-2xl">
                      <p className="text-sm text-[#6f1d2f] font-black mb-2">
                        Teacher Feedback
                      </p>

                      <p className="text-[#241316] leading-7">
                        {answer.teacherFeedback}
                      </p>
                    </div>
                  ) : (
                    <div className="bg-[#f7f1f2] border border-[#6f1d2f]/10 p-5 rounded-2xl text-[#5c4b51]">
                      {isPending
                        ? "Feedback will appear after grading."
                        : "No teacher feedback added."}
                    </div>
                  )}
                </div>
              );
            })}
          </section>
        </section>
      </main>
    </ProtectedRoute>
  );
}