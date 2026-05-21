"use client";

import Link from "next/link";
import { useEffect, useState } from "react";

type User = {
  name: string;
  email: string;
  role: "teacher" | "student";
};

const quotes = [
  "Small steps every day become big results.",
  "Learning is easier when progress is visible.",
  "A good teacher turns effort into confidence.",
];

export default function HomePage() {
  const [user, setUser] = useState<User | null>(null);
  const [checkingUser, setCheckingUser] = useState(true);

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

            if (
              currentUser?.role === "teacher" ||
              currentUser?.role === "student"
            ) {
              setUser(currentUser);
            } else {
              setUser(null);
            }
          } else {
            setUser(null);
          }
        } catch {
          if (!cancelled) {
            setUser(null);
          }
        } finally {
          if (!cancelled) {
            setCheckingUser(false);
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

  const dashboardHref =
    user?.role === "teacher"
      ? "/teacher"
      : user?.role === "student"
      ? "/student"
      : "/login";

  return (
    <main className="min-h-screen overflow-hidden">
      <section className="soft-grid relative">
        <div className="max-w-7xl mx-auto px-8 py-20 lg:py-28">
          <div className="grid lg:grid-cols-[1.05fr_0.95fr] gap-14 items-center">
            <div>
              <div className="inline-flex items-center gap-3 rounded-full bg-[#f5e7ea] px-5 py-3 text-[#6f1d2f] font-black mb-8">
                <span className="h-2.5 w-2.5 rounded-full bg-[#c79a3b]" />
                Classroom quizzes, beautifully managed
              </div>

              <h1 className="text-6xl md:text-7xl font-black leading-[0.95] tracking-tight mb-8 text-[#241316]">
                Teach with clarity.
                <span className="block text-[#6f1d2f]">
                  Grade with confidence.
                </span>
              </h1>

              <p className="text-xl leading-9 text-[#514046] max-w-2xl mb-9">
                QuizClassroom helps teachers create rich quizzes, students join
                with simple codes, and every result becomes easy to review,
                grade, and improve.
              </p>

              {checkingUser ? (
                <div className="flex gap-4">
                  <div className="h-14 w-44 rounded-2xl bg-[#eadde0] animate-pulse" />
                  <div className="h-14 w-44 rounded-2xl bg-[#eadde0] animate-pulse" />
                </div>
              ) : user ? (
                <div className="flex flex-wrap gap-4">
                  <Link
                    href={dashboardHref}
                    className="btn-burgundy px-8 py-4 rounded-2xl font-black transition"
                  >
                    Go to Dashboard
                  </Link>

                  {user.role === "teacher" ? (
                    <Link
                      href="/create"
                      className="btn-cream px-8 py-4 rounded-2xl font-black transition"
                    >
                      Create a Quiz
                    </Link>
                  ) : (
                    <Link
                      href="/student/results"
                      className="btn-cream px-8 py-4 rounded-2xl font-black transition"
                    >
                      View My Results
                    </Link>
                  )}
                </div>
              ) : (
                <div className="flex flex-wrap gap-4">
                  <Link
                    href="/login"
                    className="btn-burgundy px-8 py-4 rounded-2xl font-black transition"
                  >
                    Login
                  </Link>

                  <Link
                    href="/register"
                    className="btn-cream px-8 py-4 rounded-2xl font-black transition"
                  >
                    Create Account
                  </Link>
                </div>
              )}

              <div className="mt-12 grid sm:grid-cols-3 gap-4 max-w-2xl">
                {quotes.map((quote) => (
                  <div
                    key={quote}
                    className="card-premium rounded-3xl p-5 text-sm font-bold text-[#4a0f1d]"
                  >
                    “{quote}”
                  </div>
                ))}
              </div>
            </div>

            <div className="relative">
              <div className="absolute -top-8 -right-8 h-40 w-40 rounded-full bg-[#c79a3b]/20 blur-2xl" />
              <div className="absolute -bottom-10 -left-10 h-48 w-48 rounded-full bg-[#6f1d2f]/20 blur-3xl" />

              <div className="card-premium relative rounded-[2rem] p-6 md:p-8">
                <div className="quote-card rounded-[1.7rem] p-8 mb-6">
                  <p className="text-sm uppercase tracking-[0.28em] text-[#f6d98b] mb-4">
                    Today’s Focus
                  </p>

                  <h2 className="text-4xl font-black leading-tight mb-4">
                    “Progress is built one answer at a time.”
                  </h2>

                  <p className="text-white/75">
                    Review submissions, reward effort, and guide students with
                    meaningful feedback.
                  </p>
                </div>

                <div className="grid grid-cols-2 gap-4 mb-4">
                  <div className="rounded-3xl bg-[#f5e7ea] p-6">
                    <p className="text-[#6f1d2f] font-black mb-2">
                      Preview Graded
                    </p>
                    <h3 className="text-5xl font-black">18</h3>
                  </div>

                  <div className="rounded-3xl bg-[#fff3cf] p-6">
                    <p className="text-[#8a650e] font-black mb-2">
                      Preview Pending
                    </p>
                    <h3 className="text-5xl font-black">4</h3>
                  </div>
                </div>

                <div className="rounded-3xl border border-[#6f1d2f]/15 bg-white/70 p-6">
                  <p className="text-sm text-[#6f1d2f] font-black mb-3">
                    Example Quiz Codes
                  </p>

                  <div className="flex flex-wrap gap-3">
                    <span className="rounded-full bg-[#6f1d2f] px-4 py-2 text-white font-black">
                      CLASS5
                    </span>

                    <span className="rounded-full bg-[#6f1d2f] px-4 py-2 text-white font-black">
                      MATH01
                    </span>

                    <span className="rounded-full bg-[#6f1d2f] px-4 py-2 text-white font-black">
                      BIO22
                    </span>
                  </div>
                </div>
              </div>
            </div>
          </div>

          <div className="grid md:grid-cols-3 gap-6 mt-20">
            <div className="card-premium rounded-[2rem] p-8">
              <div className="h-12 w-12 rounded-2xl bg-[#6f1d2f] text-white grid place-items-center font-black mb-5">
                1
              </div>

              <h2 className="text-3xl font-black mb-3">Build rich quizzes</h2>

              <p className="text-[#5c4b51] leading-7">
                Create single-choice, multiple-correct, short-answer and
                paragraph questions with marks.
              </p>
            </div>

            <div className="card-premium rounded-[2rem] p-8">
              <div className="h-12 w-12 rounded-2xl bg-[#6f1d2f] text-white grid place-items-center font-black mb-5">
                2
              </div>

              <h2 className="text-3xl font-black mb-3">Students join fast</h2>

              <p className="text-[#5c4b51] leading-7">
                Students enter a join code, attempt quizzes, and track their
                pending or graded submissions.
              </p>
            </div>

            <div className="card-premium rounded-[2rem] p-8">
              <div className="h-12 w-12 rounded-2xl bg-[#6f1d2f] text-white grid place-items-center font-black mb-5">
                3
              </div>

              <h2 className="text-3xl font-black mb-3">
                Feedback that matters
              </h2>

              <p className="text-[#5c4b51] leading-7">
                Teachers review long answers, assign marks, and give feedback
                students can see later.
              </p>
            </div>
          </div>
        </div>
      </section>
    </main>
  );
}