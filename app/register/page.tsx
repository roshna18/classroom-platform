"use client";

import Link from "next/link";
import { useState } from "react";
import { useRouter } from "next/navigation";

type Role = "student" | "teacher";

type RegisterResponse = {
  message?: string;
};

export default function RegisterPage() {
  const router = useRouter();

  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");

  const [role, setRole] = useState<Role>("student");
  const [loading, setLoading] = useState(false);

  async function handleRegister(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();

    if (loading) {
      return;
    }

    setLoading(true);

    try {
      const res = await fetch("/api/auth/register", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({ name, email, password, role }),
      });

      const data: RegisterResponse = await res.json();

      if (res.ok) {
        alert("Registered successfully. Please login.");
        router.replace("/login");
      } else {
        alert(data.message || "Registration failed");
        setLoading(false);
      }
    } catch {
      alert("Something went wrong while registering");
      setLoading(false);
    }
  }

  return (
    <main className="min-h-screen soft-grid px-6 py-12 flex items-center justify-center">
      <section className="w-full max-w-6xl grid lg:grid-cols-[1.05fr_0.95fr] gap-8 items-stretch">
        <form
          onSubmit={handleRegister}
          className="card-premium rounded-[2rem] p-8 md:p-10 shadow-xl"
        >
          <div className="mb-8">
            <p className="text-xs uppercase tracking-[0.22em] text-[#6f1d2f] font-black mb-3">
              Register
            </p>

            <h1 className="text-4xl font-black text-[#241316] mb-3">
              Create your account
            </h1>

            <p className="text-[#5c4b51] leading-7">
              Choose your role and start using QuizClassroom.
            </p>
          </div>

          <div className="space-y-5">
            <div>
              <label className="block text-sm font-black text-[#241316] mb-2">
                Full Name
              </label>

              <input
                className="w-full rounded-2xl border border-[#6f1d2f]/20 bg-white px-5 py-4 font-semibold text-[#241316] outline-none transition focus:ring-4 focus:ring-[#6f1d2f]/10"
                placeholder="Enter your full name"
                value={name}
                onChange={(e) => setName(e.target.value)}
                required
              />
            </div>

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
                placeholder="Create a strong password"
                type="password"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                required
              />
            </div>

            <div>
              <label className="block text-sm font-black text-[#241316] mb-2">
                Account Type
              </label>

              <select
                className="w-full rounded-2xl border border-[#6f1d2f]/20 bg-white px-5 py-4 font-semibold text-[#241316] outline-none transition focus:ring-4 focus:ring-[#6f1d2f]/10"
                value={role}
                onChange={(e) => setRole(e.target.value as Role)}
              >
                <option value="student">Student</option>
                <option value="teacher">Teacher</option>
              </select>
            </div>

            <button
              type="submit"
              disabled={loading}
              className="btn-burgundy w-full rounded-2xl px-6 py-4 font-black disabled:opacity-60 disabled:cursor-not-allowed"
            >
              {loading ? "Creating account..." : "Create Account"}
            </button>
          </div>

          <div className="mt-7 rounded-2xl bg-[#f5e7ea] p-5 text-center">
            <p className="text-[#5c4b51] font-semibold">
              Already have an account?{" "}
              <Link
                href="/login"
                className="font-black text-[#6f1d2f] hover:underline"
              >
                Login
              </Link>
            </p>
          </div>
        </form>

        <div className="quote-card rounded-[2rem] p-8 md:p-10 shadow-2xl flex flex-col justify-between">
          <div>
            <p className="text-[#f6d98b] uppercase tracking-[0.25em] text-sm font-black mb-5">
              Join QuizClassroom
            </p>

            <h2 className="text-5xl md:text-6xl font-black leading-tight mb-6">
              One platform for teaching and learning.
            </h2>

            <p className="text-white/80 text-lg leading-8 max-w-xl">
              Teachers create assessments. Students attempt quizzes. Results,
              grading, and feedback stay organized in one clean dashboard.
            </p>
          </div>

          <div className="mt-10 grid gap-4">
            <div className="bg-white/15 border border-white/20 rounded-3xl p-5">
              <p className="text-sm uppercase tracking-[0.22em] text-[#f6d98b] font-black mb-3">
                Motivation
              </p>

              <p className="text-2xl font-black leading-snug">
                “Confidence grows when progress is tracked.”
              </p>
            </div>

            <div className="grid grid-cols-2 gap-4">
              <div className="bg-white/15 border border-white/20 rounded-3xl p-5">
                <p className="text-[#f6d98b] font-black mb-1">Teacher</p>
                <p className="text-white/75 text-sm">
                  Build quizzes and grade answers.
                </p>
              </div>

              <div className="bg-white/15 border border-white/20 rounded-3xl p-5">
                <p className="text-[#f6d98b] font-black mb-1">Student</p>
                <p className="text-white/75 text-sm">
                  Join quizzes and view feedback.
                </p>
              </div>
            </div>
          </div>
        </div>
      </section>
    </main>
  );
}