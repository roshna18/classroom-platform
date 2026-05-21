"use client";

import Link from "next/link";
import { useEffect, useState } from "react";
import DeleteQuizButton from "./DeleteQuizButton";

type Quiz = {
  _id: string;
  title: string;
  description?: string;
  joinCode?: string;
  totalMarks?: number;
  questions: unknown[];
};

type User = {
  _id?: string;
  id?: string;
  userId?: string;
  name?: string;
  email?: string;
  role?: "teacher" | "student";
};

export default function QuizCard({ quiz }: { quiz: Quiz }) {
  const [copied, setCopied] = useState(false);
  const [user, setUser] = useState<User | null>(null);
  const [loadingUser, setLoadingUser] = useState(true);

  useEffect(() => {
    let cancelled = false;

    const timer = window.setTimeout(() => {
      async function fetchUser() {
        try {
          const res = await fetch("/api/auth/me", {
            cache: "no-store",
          });

          const data = await res.json();

          if (cancelled) {
            return;
          }

          if (res.ok) {
            const currentUser = data.user || data;
            setUser(currentUser);
          } else {
            setUser(null);
          }
        } catch {
          if (!cancelled) {
            setUser(null);
          }
        } finally {
          if (!cancelled) {
            setLoadingUser(false);
          }
        }
      }

      void fetchUser();
    }, 0);

    return () => {
      cancelled = true;
      window.clearTimeout(timer);
    };
  }, []);

  const isTeacher = user?.role === "teacher";
  const isStudent = user?.role === "student";

  const totalMarks = quiz.totalMarks || quiz.questions.length || 0;

  async function copyJoinCode() {
    if (!quiz.joinCode) {
      return;
    }

    try {
      await navigator.clipboard.writeText(quiz.joinCode);
      setCopied(true);

      window.setTimeout(() => {
        setCopied(false);
      }, 1500);
    } catch {
      alert("Could not copy join code");
    }
  }

  return (
    <article className="group rounded-[2rem] border border-[#6f1d2f]/10 bg-[#fffaf3]/85 p-6 shadow-sm hover:shadow-2xl hover:-translate-y-1 transition">
      <div className="flex items-start justify-between gap-4 mb-5">
        <div>
          <p className="text-xs uppercase tracking-[0.22em] text-[#6f1d2f] font-black mb-3">
            {isTeacher ? "Teacher Quiz" : isStudent ? "Student Quiz" : "Classroom Quiz"}
          </p>

          <h2 className="text-3xl font-black leading-tight text-[#241316]">
            {quiz.title}
          </h2>
        </div>

        <div className="h-12 w-12 rounded-2xl bg-[#6f1d2f] text-white grid place-items-center font-black shrink-0 group-hover:rotate-6 transition">
          Q
        </div>
      </div>

      <p className="text-[#5c4b51] leading-7 mb-6 min-h-[56px]">
        {quiz.description || "No description added for this quiz yet."}
      </p>

      <div className="grid grid-cols-2 gap-3 mb-5">
        <div className="rounded-2xl bg-[#f5e7ea] p-4">
          <p className="text-xs uppercase tracking-[0.18em] text-[#6f1d2f] font-black mb-1">
            Questions
          </p>

          <p className="text-2xl font-black">{quiz.questions.length}</p>
        </div>

        <div className="rounded-2xl bg-[#fff3cf] p-4">
          <p className="text-xs uppercase tracking-[0.18em] text-[#9a6a00] font-black mb-1">
            Marks
          </p>

          <p className="text-2xl font-black">{totalMarks}</p>
        </div>
      </div>

      {isTeacher && (
        <div className="mb-6 rounded-2xl border border-[#6f1d2f]/15 bg-white/70 p-4">
          <p className="text-xs uppercase tracking-[0.18em] text-[#6f1d2f] font-black mb-2">
            Join Code
          </p>

          {quiz.joinCode ? (
            <div className="flex items-center justify-between gap-3">
              <span className="text-2xl font-black tracking-[0.18em] text-[#4a0f1d]">
                {quiz.joinCode}
              </span>

              <button
                type="button"
                onClick={copyJoinCode}
                className="rounded-full bg-[#6f1d2f] px-4 py-2 text-sm font-black text-white hover:bg-[#4a0f1d] transition"
              >
                {copied ? "Copied" : "Copy"}
              </button>
            </div>
          ) : (
            <p className="text-sm font-bold text-red-700">
              No join code found. Create a new quiz after the join-code update.
            </p>
          )}
        </div>
      )}

      {isStudent && (
        <div className="mb-6 rounded-2xl border border-green-100 bg-green-50 p-4">
          <p className="text-sm font-bold text-green-700">
            Ready to attempt. Submit your answers and wait for teacher grading if needed.
          </p>
        </div>
      )}

      <div className="flex flex-wrap gap-3">
        {loadingUser ? (
          <>
            <div className="h-11 w-28 rounded-2xl bg-[#eadde0] animate-pulse" />
            <div className="h-11 w-24 rounded-2xl bg-[#eadde0] animate-pulse" />
          </>
        ) : (
          <>
            {isStudent && (
              <Link
                href={`/quiz/${quiz._id}`}
                className="btn-burgundy px-5 py-3 rounded-2xl font-black"
              >
                Start Quiz
              </Link>
            )}

            {isTeacher && (
              <>
                <Link
                  href={`/edit/${quiz._id}`}
                  className="btn-cream px-5 py-3 rounded-2xl font-black"
                >
                  Edit Quiz
                </Link>

                <Link
                  href="/teacher/grade"
                  className="rounded-2xl border border-[#6f1d2f]/20 px-5 py-3 font-black text-[#6f1d2f] hover:bg-[#f5e7ea] transition"
                >
                  Grade
                </Link>

                <DeleteQuizButton quizId={quiz._id} />
              </>
            )}

            {!isTeacher && !isStudent && (
              <Link
                href="/login"
                className="btn-burgundy px-5 py-3 rounded-2xl font-black"
              >
                Login to Continue
              </Link>
            )}
          </>
        )}
      </div>
    </article>
  );
}