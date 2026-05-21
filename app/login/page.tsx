"use client";

import Link from "next/link";
import { useState } from "react";
import { useRouter } from "next/navigation";

type LoginResponse = {
  message?: string;
  user?: {
    _id?: string;
    id?: string;
    userId?: string;
    name?: string;
    email?: string;
    role?: "teacher" | "student";
  };
  role?: "teacher" | "student";
};

export default function LoginPage() {
  const router = useRouter();

  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");

  const [loading, setLoading] = useState(false);

  async function handleLogin(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();

    if (loading) {
      return;
    }

    setLoading(true);

    try {
      const res = await fetch("/api/auth/login", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({ email, password }),
      });

      const data: LoginResponse = await res.json();

      if (!res.ok) {
        alert(data.message || "Login failed");
        setLoading(false);
        return;
      }

      const loggedInUser = data.user || data;

      if (loggedInUser.role === "teacher") {
        router.replace("/teacher");
        router.refresh();
      } else if (loggedInUser.role === "student") {
        router.replace("/student");
        router.refresh();
      } else {
        alert("Login successful, but role is missing");
        setLoading(false);
      }
    } catch {
      alert("Something went wrong while logging in");
      setLoading(false);
    }
  }

  return (
    <main className="min-h-screen soft-grid px-6 py-12 flex items-center justify-center">
      <section className="w-full max-w-6xl grid lg:grid-cols-[0.95fr_1.05fr] gap-8 items-stretch">
        <div className="quote-card rounded-[2rem] p-8 md:p-10 shadow-2xl flex flex-col justify-between">
          <div>
            <p className="text-[#f6d98b] uppercase tracking-[0.25em] text-sm font-black mb-5">
              Welcome Back
            </p>

            <h1 className="text-5xl md:text-6xl font-black leading-tight mb-6">
              Continue your learning journey.
            </h1>

            <p className="text-white/80 text-lg leading-8 max-w-xl">
              Sign in to create quizzes, attempt assessments, review feedback,
              and keep every classroom result organized.
            </p>
          </div>

          <div className="mt-10 grid gap-4">
            <div className="bg-white/15 border border-white/20 rounded-3xl p-5">
              <p className="text-sm uppercase tracking-[0.22em] text-[#f6d98b] font-black mb-3">
                Motivation
              </p>

              <p className="text-2xl font-black leading-snug">
                “Progress begins the moment you show up.”
              </p>
            </div>

            <div className="grid grid-cols-2 gap-4">
              <div className="bg-white/15 border border-white/20 rounded-3xl p-5">
                <p className="text-[#f6d98b] font-black mb-1">Teachers</p>
                <p className="text-white/75 text-sm">
                  Create, manage, and grade.
                </p>
              </div>

              <div className="bg-white/15 border border-white/20 rounded-3xl p-5">
                <p className="text-[#f6d98b] font-black mb-1">Students</p>
                <p className="text-white/75 text-sm">
                  Join, submit, and improve.
                </p>
              </div>
            </div>
          </div>
        </div>

        <form
          onSubmit={handleLogin}
          className="card-premium rounded-[2rem] p-8 md:p-10 shadow-xl"
        >
          <div className="mb-8">
            <p className="text-xs uppercase tracking-[0.22em] text-[#6f1d2f] font-black mb-3">
              Login
            </p>

            <h2 className="text-4xl font-black text-[#241316] mb-3">
              Access your account
            </h2>

            <p className="text-[#5c4b51] leading-7">
              Enter your email and password to continue.
            </p>
          </div>

          <div className="space-y-5">
            <div>
              <label className="block text-sm font-black text-[#241316] mb-2">
                Email Address
              </label>

              <input
                className="w-full rounded-2xl border border-[#6f1d2f]/20 bg-white px-5 py-4 font-semibold text-[#241316] outline-none transition focus:ring-4 focus:ring-[#6f1d2f]/10"
                placeholder="you@example.com"
                type="email"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                required
              />
            </div>

            <div>
              <label className="block text-sm font-black text-[#241316] mb-2">
                Password
              </label>

              <input
                className="w-full rounded-2xl border border-[#6f1d2f]/20 bg-white px-5 py-4 font-semibold text-[#241316] outline-none transition focus:ring-4 focus:ring-[#6f1d2f]/10"
                placeholder="Enter your password"
                type="password"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                required
              />
            </div>

            <button
              type="submit"
              disabled={loading}
              className="btn-burgundy w-full rounded-2xl px-6 py-4 font-black disabled:opacity-60 disabled:cursor-not-allowed"
            >
              {loading ? "Logging in..." : "Login"}
            </button>
          </div>

          <div className="mt-7 rounded-2xl bg-[#f5e7ea] p-5 text-center">
            <p className="text-[#5c4b51] font-semibold">
              New to QuizClassroom?{" "}
              <Link
                href="/register"
                className="font-black text-[#6f1d2f] hover:underline"
              >
                Create an account
              </Link>
            </p>
          </div>
        </form>
      </section>
    </main>
  );
}