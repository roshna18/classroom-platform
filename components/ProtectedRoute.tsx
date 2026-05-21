"use client";

import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";

type User = {
  _id?: string;
  id?: string;
  userId?: string;
  name?: string;
  email?: string;
  role?: "teacher" | "student";
};

type ProtectedRouteProps = {
  children: React.ReactNode;
  allowedRoles: ("teacher" | "student")[];
};

export default function ProtectedRoute({
  children,
  allowedRoles,
}: ProtectedRouteProps) {
  const router = useRouter();

  const [user, setUser] = useState<User | null>(null);
  const [checking, setChecking] = useState(true);

  useEffect(() => {
    let cancelled = false;

    async function checkUser() {
      try {
        const res = await fetch("/api/auth/me", {
          cache: "no-store",
        });

        const data = await res.json();

        if (cancelled) return;

        if (!res.ok) {
          setUser(null);
          setChecking(false);
          router.replace("/login");
          return;
        }

        const currentUser = data.user || data;

        if (!currentUser?.role) {
          setUser(null);
          setChecking(false);
          router.replace("/login");
          return;
        }

        if (!allowedRoles.includes(currentUser.role)) {
          setUser(currentUser);
          setChecking(false);

          if (currentUser.role === "teacher") {
            router.replace("/teacher");
          } else {
            router.replace("/student");
          }

          return;
        }

        setUser(currentUser);
        setChecking(false);
      } catch {
        if (cancelled) return;

        setUser(null);
        setChecking(false);
        router.replace("/login");
      }
    }

    checkUser();

    return () => {
      cancelled = true;
    };
  }, [allowedRoles, router]);

  if (checking) {
    return (
      <main className="min-h-screen flex items-center justify-center bg-gray-100">
        <div className="bg-white p-8 rounded-2xl shadow text-center">
          <p className="text-lg font-semibold">Checking login...</p>
          <p className="text-gray-500 text-sm mt-2">Please wait</p>
        </div>
      </main>
    );
  }

  if (!user) {
    return null;
  }

  return <>{children}</>;
}