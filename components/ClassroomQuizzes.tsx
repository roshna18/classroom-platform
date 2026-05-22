"use client";

import Link from "next/link";
import { useEffect, useMemo, useState } from "react";

type UserRole = "teacher" | "student";

type Quiz = {
  _id: string;
  title: string;
  description?: string;
  joinCode?: string;
  totalMarks?: number;
  classroomId?: string;
  classroomName?: string;
  questions?: unknown[];
  createdAt?: string;
};

type ClassroomQuizzesProps = {
  classroomId: string;
  classroomName: string;
  role: UserRole;
};

export default function ClassroomQuizzes({
  classroomId,
  classroomName,
  role,
}: ClassroomQuizzesProps) {
  const [quizzes, setQuizzes] = useState<Quiz[]>([]);
  const [loading, setLoading] = useState(true);
  const [attachingId, setAttachingId] = useState("");

  const attachedQuizzes = useMemo(() => {
    return quizzes.filter((quiz) => quiz.classroomId === classroomId);
  }, [quizzes, classroomId]);

  const unattachedQuizzes = useMemo(() => {
    return quizzes.filter((quiz) => !quiz.classroomId);
  }, [quizzes]);

  useEffect(() => {
    let cancelled = false;

    async function fetchQuizzes() {
      try {
        setLoading(true);

        const params = new URLSearchParams();

        params.set("classroomId", classroomId);

        if (role === "teacher") {
          params.set("includeUnattached", "true");
        }

        const res = await fetch(`/api/quizzes?${params.toString()}`, {
          cache: "no-store",
        });

        const data = await res.json();

        if (cancelled) {
          return;
        }

        if (res.ok && Array.isArray(data)) {
          setQuizzes(data);
        } else {
          console.log("CLASSROOM QUIZZES FETCH ERROR:", data);
          setQuizzes([]);
        }
      } catch (error) {
        console.log("CLASSROOM QUIZZES FETCH FAILED:", error);

        if (!cancelled) {
          setQuizzes([]);
        }
      } finally {
        if (!cancelled) {
          setLoading(false);
        }
      }
    }

    if (classroomId) {
      void fetchQuizzes();
    }

    return () => {
      cancelled = true;
    };
  }, [classroomId, role]);

  async function attachQuiz(quizId: string) {
    try {
      setAttachingId(quizId);

      const res = await fetch(`/api/quizzes/${quizId}/attach-classroom`, {
        method: "PUT",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({
          classroomId,
          classroomName,
        }),
      });

      const data = await res.json();

      if (!res.ok) {
        alert(data.message || "Failed to attach quiz.");
        return;
      }

      const updatedQuiz = data.quiz as Quiz;

      setQuizzes((previous) => {
        return previous.map((quiz) => {
          return quiz._id === updatedQuiz._id ? updatedQuiz : quiz;
        });
      });

      alert("Quiz attached to classroom.");
    } catch (error) {
      console.log("ATTACH QUIZ FAILED:", error);
      alert("Something went wrong while attaching quiz.");
    } finally {
      setAttachingId("");
    }
  }

  const createQuizHref = `/create?classroomId=${encodeURIComponent(
    classroomId
  )}&classroomName=${encodeURIComponent(classroomName)}`;

  return (
    <section className="card-premium rounded-[2rem] p-8">
      <div className="flex flex-col lg:flex-row lg:items-start lg:justify-between gap-6 mb-6">
        <div>
          <p className="text-[#6f1d2f] uppercase tracking-[0.22em] text-sm font-black mb-3">
            Classroom Quizzes
          </p>

          <h2 className="text-4xl font-black mb-3">
            Quizzes for this classroom
          </h2>

          <p className="text-[#5c4b51] leading-7 max-w-2xl">
            {role === "teacher"
              ? "Create quizzes for this classroom or attach your older quizzes here."
              : "Take quizzes assigned to this classroom and track your progress."}
          </p>
        </div>

        {role === "teacher" && (
          <Link
            href={createQuizHref}
            className="btn-burgundy px-6 py-4 rounded-2xl font-black inline-block"
          >
            Create Classroom Quiz
          </Link>
        )}
      </div>

      {loading ? (
        <div className="rounded-3xl bg-[#fffaf3] border border-[#6f1d2f]/10 p-5">
          <p className="text-[#6f1d2f] font-black">
            Loading quizzes...
          </p>
        </div>
      ) : (
        <>
          {attachedQuizzes.length === 0 ? (
            <div className="rounded-3xl bg-[#fffaf3] border border-[#6f1d2f]/10 p-5 mb-6">
              <h3 className="text-2xl font-black mb-2">
                No quizzes attached yet
              </h3>

              <p className="text-[#5c4b51] leading-7">
                {role === "teacher"
                  ? "Create a new classroom quiz or attach one of your older quizzes below."
                  : "Your teacher has not assigned any quizzes to this classroom yet."}
              </p>
            </div>
          ) : (
            <div className="grid md:grid-cols-2 gap-5 mb-8">
              {attachedQuizzes.map((quiz) => {
                const questionCount = quiz.questions?.length || 0;

                return (
                  <div
                    key={quiz._id}
                    className="rounded-3xl bg-[#fffaf3] border border-[#6f1d2f]/10 p-6"
                  >
                    <div className="flex items-start justify-between gap-4 mb-4">
                      <div>
                        <h3 className="text-2xl font-black mb-2">
                          {quiz.title}
                        </h3>

                        <p className="text-[#5c4b51] leading-7">
                          {quiz.description || "No description provided."}
                        </p>
                      </div>

                      <span className="rounded-2xl bg-[#6f1d2f] text-white px-4 py-2 text-sm font-black">
                        {questionCount} Qs
                      </span>
                    </div>

                    <div className="grid grid-cols-2 gap-3 mb-5">
                      <div className="rounded-2xl bg-white border border-[#6f1d2f]/10 p-4">
                        <p className="text-xs uppercase tracking-[0.18em] text-[#6f1d2f] font-black">
                          Marks
                        </p>

                        <p className="text-2xl font-black">
                          {quiz.totalMarks || questionCount}
                        </p>
                      </div>

                      <div className="rounded-2xl bg-white border border-[#6f1d2f]/10 p-4">
                        <p className="text-xs uppercase tracking-[0.18em] text-[#6f1d2f] font-black">
                          Code
                        </p>

                        <p className="text-2xl font-black tracking-widest">
                          {quiz.joinCode || "N/A"}
                        </p>
                      </div>
                    </div>

                    <div className="flex flex-wrap gap-3">
                      {role === "student" ? (
                        <Link
                          href={`/quiz/${quiz._id}`}
                          className="btn-burgundy px-5 py-3 rounded-2xl font-black"
                        >
                          Take Quiz
                        </Link>
                      ) : (
                        <>
                          <Link
                            href={`/edit/${quiz._id}`}
                            className="btn-burgundy px-5 py-3 rounded-2xl font-black"
                          >
                            Edit Quiz
                          </Link>

                          <Link
                            href="/teacher/grade"
                            className="btn-cream px-5 py-3 rounded-2xl font-black"
                          >
                            View Results
                          </Link>
                        </>
                      )}
                    </div>
                  </div>
                );
              })}
            </div>
          )}

          {role === "teacher" && unattachedQuizzes.length > 0 && (
            <div className="rounded-[2rem] bg-white border border-[#6f1d2f]/10 p-6">
              <h3 className="text-3xl font-black mb-3">
                Attach older quizzes
              </h3>

              <p className="text-[#5c4b51] leading-7 mb-5">
                These quizzes were created before classroom linking. Attach them
                here so students can access them inside this classroom.
              </p>

              <div className="space-y-3">
                {unattachedQuizzes.map((quiz) => {
                  const questionCount = quiz.questions?.length || 0;

                  return (
                    <div
                      key={quiz._id}
                      className="rounded-3xl bg-[#fffaf3] border border-[#6f1d2f]/10 p-5 flex flex-col md:flex-row md:items-center md:justify-between gap-4"
                    >
                      <div>
                        <h4 className="text-xl font-black">
                          {quiz.title}
                        </h4>

                        <p className="text-sm text-[#5c4b51]">
                          {questionCount} questions • Code{" "}
                          {quiz.joinCode || "N/A"}
                        </p>
                      </div>

                      <button
                        type="button"
                        onClick={() => void attachQuiz(quiz._id)}
                        disabled={attachingId === quiz._id}
                        className="btn-burgundy px-5 py-3 rounded-2xl font-black disabled:opacity-60"
                      >
                        {attachingId === quiz._id
                          ? "Attaching..."
                          : "Attach"}
                      </button>
                    </div>
                  );
                })}
              </div>
            </div>
          )}
        </>
      )}
    </section>
  );
}