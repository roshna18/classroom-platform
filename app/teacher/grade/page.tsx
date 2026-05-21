"use client";

import { useCallback, useEffect, useState } from "react";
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
  studentName?: string;
  studentEmail?: string;
  score: number;
  totalMarks: number;
  totalQuestions: number;
  status: "pending" | "graded";
  answers: Answer[];
  createdAt?: string;
};

function formatDate(dateValue?: string) {
  if (!dateValue) {
    return "Unknown date";
  }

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

  return "Manual grading";
}

export default function GradePage() {
  const [results, setResults] = useState<Result[]>([]);
  const [loading, setLoading] = useState(true);
  const [savingId, setSavingId] = useState<string | null>(null);

  const fetchResults = useCallback(async () => {
    try {
      setLoading(true);

      const res = await fetch("/api/results", {
        cache: "no-store",
      });

      const data = await res.json();

      if (res.ok && Array.isArray(data)) {
        const pendingResults = data.filter((result: Result) => {
          return result.status === "pending";
        });

        setResults(pendingResults);
      } else {
        setResults([]);
      }
    } catch {
      setResults([]);
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    const timer = window.setTimeout(() => {
      void fetchResults();
    }, 0);

    return () => {
      window.clearTimeout(timer);
    };
  }, [fetchResults]);

  function updateMarks(resultIndex: number, answerIndex: number, value: number) {
    setResults((previousResults) =>
      previousResults.map((result, rIndex) => {
        if (rIndex !== resultIndex) {
          return result;
        }

        return {
          ...result,
          answers: result.answers.map((answer, aIndex) => {
            if (aIndex !== answerIndex) {
              return answer;
            }

            const safeMarks = Math.max(
              0,
              Math.min(Number(value || 0), answer.marks || 0)
            );

            return {
              ...answer,
              awardedMarks: safeMarks,
              isCorrect: safeMarks === answer.marks,
            };
          }),
        };
      })
    );
  }

  function updateFeedback(
    resultIndex: number,
    answerIndex: number,
    feedback: string
  ) {
    setResults((previousResults) =>
      previousResults.map((result, rIndex) => {
        if (rIndex !== resultIndex) {
          return result;
        }

        return {
          ...result,
          answers: result.answers.map((answer, aIndex) => {
            if (aIndex !== answerIndex) {
              return answer;
            }

            return {
              ...answer,
              teacherFeedback: feedback,
            };
          }),
        };
      })
    );
  }

  function calculateScore(result: Result) {
    return result.answers.reduce((sum, answer) => {
      return sum + Number(answer.awardedMarks || 0);
    }, 0);
  }

  async function submitGrade(result: Result) {
    const newScore = calculateScore(result);

    setSavingId(result._id);

    try {
      const res = await fetch(`/api/results/${result._id}`, {
        method: "PUT",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({
          score: newScore,
          answers: result.answers,
          status: "graded",
        }),
      });

      const data = await res.json();

      if (res.ok) {
        alert("Graded successfully");
        await fetchResults();
      } else {
        alert(data.message || "Failed to grade");
      }
    } catch {
      alert("Something went wrong while grading");
    } finally {
      setSavingId(null);
    }
  }

  return (
    <ProtectedRoute allowedRoles={["teacher"]}>
      <main className="min-h-screen soft-grid px-6 py-10">
        <section className="max-w-7xl mx-auto">
          <div className="quote-card rounded-[2rem] p-8 md:p-10 shadow-2xl mb-8">
            <div className="flex flex-col lg:flex-row lg:items-end lg:justify-between gap-8">
              <div>
                <p className="text-[#f6d98b] uppercase tracking-[0.25em] text-sm font-black mb-4">
                  Grading Queue
                </p>

                <h1 className="text-5xl md:text-6xl font-black leading-tight mb-4">
                  Review answers.
                  <span className="block">Return better feedback.</span>
                </h1>

                <p className="text-white/80 text-lg max-w-2xl leading-8">
                  Assign marks, review paragraph answers, and send useful
                  feedback back to students.
                </p>
              </div>

              <div className="bg-white/15 border border-white/20 rounded-3xl p-6 max-w-md">
                <p className="text-sm uppercase tracking-[0.22em] text-[#f6d98b] font-black mb-3">
                  Teacher Note
                </p>

                <p className="text-2xl font-black leading-snug">
                  “A grade tells what happened. Feedback tells what to improve.”
                </p>
              </div>
            </div>
          </div>

          {loading ? (
            <div className="card-premium p-8 rounded-[2rem] text-center">
              <p className="text-lg font-black text-[#6f1d2f]">
                Loading submissions...
              </p>
            </div>
          ) : results.length === 0 ? (
            <div className="card-premium p-8 rounded-[2rem] text-center">
              <h2 className="text-3xl font-black mb-3">
                No pending submissions
              </h2>

              <p className="text-[#5c4b51]">
                All student submissions are already graded.
              </p>
            </div>
          ) : (
            <div className="space-y-8">
              {results.map((result, resultIndex) => {
                const currentScore = calculateScore(result);

                return (
                  <section
                    key={result._id}
                    className="card-premium p-6 md:p-8 rounded-[2rem]"
                  >
                    <div className="flex flex-col md:flex-row md:items-start md:justify-between gap-4 border-b border-[#6f1d2f]/10 pb-6 mb-6">
                      <div>
                        <p className="text-xs uppercase tracking-[0.22em] text-[#6f1d2f] font-black mb-2">
                          Submitted {formatDate(result.createdAt)}
                        </p>

                        <h2 className="text-3xl font-black">
                          {result.quizTitle}
                        </h2>

                        <p className="text-[#5c4b51] mt-2">
                          Student:{" "}
                          <span className="font-black text-[#241316]">
                            {result.studentName || "Unknown Student"}
                          </span>
                        </p>

                        {result.studentEmail && (
                          <p className="text-[#5c4b51]">
                            Email: {result.studentEmail}
                          </p>
                        )}
                      </div>

                      <div className="bg-[#fff3cf] border border-[#c79a3b]/30 p-5 rounded-2xl min-w-[220px]">
                        <p className="text-sm text-[#9a6a00] font-black">
                          Current Score
                        </p>

                        <h3 className="text-4xl font-black">
                          {currentScore}/{result.totalMarks}
                        </h3>

                        <p className="text-sm text-[#5c4b51]">
                          {result.totalQuestions} questions
                        </p>
                      </div>
                    </div>

                    <div className="space-y-5">
                      {result.answers.map((answer, answerIndex) => (
                        <div
                          key={`${answer.questionId}-${answerIndex}`}
                          className="border border-[#6f1d2f]/10 bg-[#fffaf3] p-5 rounded-2xl"
                        >
                          <div className="flex flex-col md:flex-row md:items-start md:justify-between gap-3 mb-4">
                            <div>
                              <p className="text-xs uppercase tracking-[0.18em] text-[#6f1d2f] font-black mb-2">
                                Question {answerIndex + 1} •{" "}
                                {answer.questionType}
                              </p>

                              <h3 className="font-black text-xl">
                                {answer.questionText ||
                                  "Question text not saved"}
                              </h3>
                            </div>

                            <span className="bg-[#f5e7ea] text-[#6f1d2f] px-4 py-2 rounded-full text-sm font-black">
                              Max Marks: {answer.marks}
                            </span>
                          </div>

                          <div className="grid md:grid-cols-2 gap-4 mb-4">
                            <div className="bg-white border border-[#6f1d2f]/10 p-5 rounded-2xl">
                              <p className="text-sm text-[#6f1d2f] font-black mb-2">
                                Student Answer
                              </p>

                              <p className="font-bold text-[#241316] leading-7">
                                {formatAnswer(answer.selectedAnswer)}
                              </p>
                            </div>

                            <div className="bg-green-50 border border-green-100 p-5 rounded-2xl">
                              <p className="text-sm text-green-700 font-black mb-2">
                                Expected Answer
                              </p>

                              <p className="font-bold text-[#241316] leading-7">
                                {getExpectedAnswer(answer)}
                              </p>
                            </div>
                          </div>

                          <div className="grid md:grid-cols-2 gap-4">
                            <div>
                              <label className="block text-sm font-black mb-2 text-[#241316]">
                                Awarded Marks
                              </label>

                              <input
                                type="number"
                                min="0"
                                max={answer.marks}
                                className="w-full border border-[#6f1d2f]/20 p-3 rounded-xl bg-white focus:outline-none focus:ring-4 focus:ring-[#6f1d2f]/10"
                                value={answer.awardedMarks}
                                onChange={(e) =>
                                  updateMarks(
                                    resultIndex,
                                    answerIndex,
                                    Number(e.target.value)
                                  )
                                }
                              />

                              <p className="text-xs text-[#5c4b51] mt-1">
                                Enter between 0 and {answer.marks}
                              </p>
                            </div>

                            <div>
                              <label className="block text-sm font-black mb-2 text-[#241316]">
                                Teacher Feedback
                              </label>

                              <input
                                className="w-full border border-[#6f1d2f]/20 p-3 rounded-xl bg-white focus:outline-none focus:ring-4 focus:ring-[#6f1d2f]/10"
                                placeholder="Write feedback..."
                                value={answer.teacherFeedback || ""}
                                onChange={(e) =>
                                  updateFeedback(
                                    resultIndex,
                                    answerIndex,
                                    e.target.value
                                  )
                                }
                              />
                            </div>
                          </div>
                        </div>
                      ))}
                    </div>

                    <div className="flex justify-end mt-6">
                      <button
                        type="button"
                        disabled={savingId === result._id}
                        onClick={() => void submitGrade(result)}
                        className="btn-burgundy px-8 py-4 rounded-2xl font-black disabled:opacity-60 disabled:cursor-not-allowed"
                      >
                        {savingId === result._id
                          ? "Saving..."
                          : "Submit Grade"}
                      </button>
                    </div>
                  </section>
                );
              })}
            </div>
          )}
        </section>
      </main>
    </ProtectedRoute>
  );
}