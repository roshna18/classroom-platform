"use client";

import Link from "next/link";
import { useCallback, useEffect, useState } from "react";
import { usePathname, useRouter } from "next/navigation";

type User = {
  name: string;
  email: string;
  role: "teacher" | "student";
};

export default function Navbar() {
  const router = useRouter();
  const pathname = usePathname();

  const [user, setUser] = useState<User | null>(null);
  const [loading, setLoading] = useState(true);

  const fetchUser = useCallback(async () => {
    try {
      const res = await fetch("/api/auth/me", {
        cache: "no-store",
      });

      const data = await res.json();

      if (res.ok) {
        const currentUser = data.user || data;

        if (currentUser?.role === "teacher" || currentUser?.role === "student") {
          setUser(currentUser);
        } else {
          setUser(null);
        }
      } else {
        setUser(null);
      }
    } catch {
      setUser(null);
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    let cancelled = false;

    const timer = window.setTimeout(() => {
      if (!cancelled) {
        void fetchUser();
      }
    }, 0);

    return () => {
      cancelled = true;
      window.clearTimeout(timer);
    };
  }, [fetchUser, pathname]);

  async function handleLogout() {
    try {
      await fetch("/api/auth/logout", {
        method: "POST",
      });
    } catch {
      // Ignore logout network error and still clear UI.
    }

    setUser(null);
    router.push("/login");
    router.refresh();
  }

  const dashboardHref =
    user?.role === "teacher"
      ? "/teacher"
      : user?.role === "student"
      ? "/student"
      : "/login";

  return (
    <header className="sticky top-0 z-50 border-b border-[#6f1d2f]/10 bg-[#fffaf3]/90 backdrop-blur-xl">
      <nav className="max-w-7xl mx-auto px-6 py-4 flex items-center justify-between gap-6">
        <Link href="/" className="flex items-center gap-3 shrink-0">
          <div className="h-11 w-11 rounded-2xl bg-[#6f1d2f] text-white grid place-items-center font-black shadow-lg">
            Q
          </div>

          <span className="logo-font text-2xl md:text-3xl font-black tracking-tight text-[#6f1d2f]">
            QuizClassroom
          </span>
        </Link>

        <div className="flex items-center gap-3 md:gap-6 text-[14px] md:text-[15px] font-bold">
          <Link href="/" className="hover:text-[#6f1d2f] transition">
            Home
          </Link>

          {!loading && user && (
            <>
              <Link
                href={dashboardHref}
                className="hover:text-[#6f1d2f] transition"
              >
                Dashboard
              </Link>

              <Link href="/quizzes" className="hover:text-[#6f1d2f] transition">
                Quizzes
              </Link>

              {user.role === "teacher" && (
                <Link
                  href="/teacher/grade"
                  className="hidden md:inline hover:text-[#6f1d2f] transition"
                >
                  Grade
                </Link>
              )}

              {user.role === "student" && (
                <Link
                  href="/student/results"
                  className="hidden md:inline hover:text-[#6f1d2f] transition"
                >
                  My Results
                </Link>
              )}
            </>
          )}

          {!loading && !user && (
            <>
              <Link href="/login" className="hover:text-[#6f1d2f] transition">
                Login
              </Link>

              <Link
                href="/register"
                className="hover:text-[#6f1d2f] transition"
              >
                Register
              </Link>
            </>
          )}

          {!loading && user && (
            <>
              <div className="hidden lg:flex items-center gap-3 rounded-full bg-[#f5e7ea] px-4 py-2">
                <span className="font-black text-[#4a0f1d] max-w-[140px] truncate">
                  {user.name}
                </span>

                <span className="text-xs uppercase tracking-[0.18em] text-[#6f1d2f]">
                  {user.role}
                </span>
              </div>

              <button
                type="button"
                onClick={handleLogout}
                className="rounded-full bg-[#6f1d2f] px-4 md:px-5 py-2.5 md:py-3 text-white font-black hover:bg-[#4a0f1d] transition shadow-lg"
              >
                Logout
              </button>
            </>
          )}
        </div>
      </nav>
    </header>
  );
}