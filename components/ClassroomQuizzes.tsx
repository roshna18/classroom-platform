"use client";

import Link from "next/link";
import { useCallback, useEffect, useState } from "react";

type Quiz = {
  _id: string;
  title: string;
  description?: string;
  joinCode?: string;
  totalMarks?: number;
  questions?: unknown[];
  classroomId?: string;
  classroomName?: string;
  createdAt?: string;
};

type ClassroomQuizzesProps = {
  classroomId: string;
  classroomName: string;
  role: "teacher" | "student";
};

export default function ClassroomQuizzes({
  classroomId,
  classroomName,
  role,
}: ClassroomQuizzesProps) {
  const [quizzes, setQuizzes] = useState<Quiz[]>([]);
  const [loading, setLoading] = useState(true);

  const fetchQuizzes = useCallback(async () => {
    try {
      const res = await fetch(`/api/classrooms/${classroomId}/quizzes`, {
        cache: "no-store",
      });

      const data = await res.json();

      if (res.ok && Array.isArray(data)) {
        setQuizzes(data);
      } else {
        setQuizzes([]);
      }
    } catch {
      setQuizzes([]);
    } finally {
      setLoading(false);
    }
  }, [classroomId]);

  useEffect(() => {
    void fetchQuizzes();
  }, [fetchQuizzes]);

  async function copyJoinCode(code?: string) {
    if (!code) {
      alert("No quiz code found.");
      return;
    }

    try {
      if (navigator.clipboard && window.isSecureContext) {
        await navigator.clipboard.writeText(code);
      } else {
        const textArea = document.createElement("textarea");
        textArea.value = code;
        textArea.style.position = "fixed";
        textArea.style.left = "-999999px";
        textArea.style.top = "-999999px";
        document.body.appendChild(textArea);
        textArea.focus();
        textArea.select();
        document.execCommand("copy");
        textArea.remove();
      }

      alert(`Copied quiz code: ${code}`);
    } catch {
      alert(`Copy failed. Quiz code: ${code}`);
    }
  }

  const createQuizHref = `/create?classroomId=${encodeURIComponent(
    classroomId
  )}&classroomName=${encodeURIComponent(classroomName)}`;

  return (
    <section className="card-premium rounded-[2rem] p-6 md:p-8">
      <div className="flex flex-col md:flex-row md:items-start md:justify-between gap-5 mb-6">
        <div>
          <p className="text-[#6f1d2f] uppercase tracking-[0.22em] text-xs font-black mb-2">
            Course Quizzes
          </p>

          <h2 className="text-4xl font-black">Classroom Quizzes</h2>

          <p className="text-[#5c4b51] mt-2">
            {role === "teacher"
              ? "Create and manage quizzes for this classroom."
              : "View quizzes assigned to this classroom."}
          </p>
        </div>

        {role === "teacher" && (
          <Link
            href={createQuizHref}
            className="btn-burgundy px-6 py-4 rounded-2xl font-black"
          >
            Create Quiz
          </Link>
        )}
      </div>

      {loading ? (
        <p className="text-[#5c4b51]">Loading quizzes...</p>
      ) : quizzes.length === 0 ? (
        <div className="rounded-3xl bg-[#fffaf3] border border-[#6f1d2f]/10 p-6 text-center">
          <h3 className="text-2xl font-black mb-2">No quizzes yet</h3>

          <p className="text-[#5c4b51] leading-7 mb-5">
            {role === "teacher"
              ? "Create the first quiz for this classroom."
              : "Your teacher has not assigned any quizzes yet."}
          </p>

          {role === "teacher" && (
            <Link
              href={createQuizHref}
              className="btn-burgundy px-6 py-3 rounded-2xl font-black inline-block"
            >
              Create First Quiz
            </Link>
          )}
        </div>
      ) : (
        <div className="grid md:grid-cols-2 gap-5">
          {quizzes.map((quiz) => {
            const questionCount = quiz.questions?.length || 0;

            return (
              <div
                key={quiz._id}
                className="rounded-3xl bg-[#fffaf3] border border-[#6f1d2f]/10 p-5"
              >
                <div className="flex items-start justify-between gap-4 mb-3">
                  <div>
                    <h3 className="text-2xl font-black">{quiz.title}</h3>

                    <p className="text-[#5c4b51] mt-1">
                      {questionCount} question
                      {questionCount === 1 ? "" : "s"} •{" "}
                      {quiz.totalMarks || questionCount} marks
                    </p>
                  </div>

                  <button
                    type="button"
                    onClick={() => void copyJoinCode(quiz.joinCode)}
                    className="rounded-full bg-[#6f1d2f] px-4 py-2 text-white text-sm font-black"
                  >
                    {quiz.joinCode || "CODE"}
                  </button>
                </div>

                {quiz.description && (
                  <p className="text-[#5c4b51] leading-7 mb-4">
                    {quiz.description}
                  </p>
                )}

                <div className="flex flex-wrap gap-3">
                  {role === "student" ? (
                    <Link
                      href={`/quiz/${quiz._id}`}
                      className="btn-burgundy px-5 py-3 rounded-2xl font-black"
                    >
                      Attempt Quiz
                    </Link>
                  ) : (
                    <Link
                      href={`/edit/${quiz._id}`}
                      className="btn-cream px-5 py-3 rounded-2xl font-black"
                    >
                      Edit Quiz
                    </Link>
                  )}

                  <Link
                    href={`/quiz/${quiz._id}`}
                    className="btn-cream px-5 py-3 rounded-2xl font-black"
                  >
                    View
                  </Link>
                </div>
              </div>
            );
          })}
        </div>
      )}
    </section>
  );
}