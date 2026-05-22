"use client";

import Link from "next/link";
import { useCallback, useEffect, useState } from "react";

type Result = {
  _id: string;
  quizTitle: string;
  studentName?: string;
  studentEmail?: string;
  score: number;
  totalMarks: number;
  totalQuestions: number;
  status: "pending" | "graded";
  createdAt?: string;
};

type ClassroomResultsProps = {
  classroomId: string;
  role: "teacher" | "student";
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

export default function ClassroomResults({
  classroomId,
  role,
}: ClassroomResultsProps) {
  const [results, setResults] = useState<Result[]>([]);
  const [loading, setLoading] = useState(true);

  const fetchResults = useCallback(async () => {
    try {
      const res = await fetch(`/api/classrooms/${classroomId}/results`, {
        cache: "no-store",
      });

      const data = await res.json();

      if (res.ok && Array.isArray(data)) {
        setResults(data);
      } else {
        setResults([]);
      }
    } catch {
      setResults([]);
    } finally {
      setLoading(false);
    }
  }, [classroomId]);

  useEffect(() => {
    void fetchResults();
  }, [fetchResults]);

  return (
    <section className="card-premium rounded-[2rem] p-6 md:p-8">
      <div className="mb-6">
        <p className="text-[#6f1d2f] uppercase tracking-[0.22em] text-xs font-black mb-2">
          Quiz Results
        </p>

        <h2 className="text-4xl font-black">
          {role === "teacher" ? "Classroom Submissions" : "My Results"}
        </h2>

        <p className="text-[#5c4b51] mt-2">
          {role === "teacher"
            ? "Track student quiz submissions for this classroom."
            : "View your submitted quiz results for this classroom."}
        </p>
      </div>

      {loading ? (
        <p className="text-[#5c4b51]">Loading results...</p>
      ) : results.length === 0 ? (
        <div className="rounded-3xl bg-[#fffaf3] border border-[#6f1d2f]/10 p-6 text-center">
          <h3 className="text-2xl font-black mb-2">No results yet</h3>

          <p className="text-[#5c4b51] leading-7">
            {role === "teacher"
              ? "No student has submitted a classroom quiz yet."
              : "You have not submitted any quiz in this classroom yet."}
          </p>
        </div>
      ) : (
        <div className="space-y-4">
          {results.map((result) => (
            <div
              key={result._id}
              className="rounded-3xl bg-[#fffaf3] border border-[#6f1d2f]/10 p-5"
            >
              <div className="flex flex-col lg:flex-row lg:items-center lg:justify-between gap-4">
                <div>
                  <p className="text-xs uppercase tracking-[0.18em] text-[#6f1d2f] font-black mb-2">
                    Submitted {formatDate(result.createdAt)}
                  </p>

                  <h3 className="text-2xl font-black">{result.quizTitle}</h3>

                  {role === "teacher" && (
                    <p className="text-[#5c4b51] mt-1">
                      Student:{" "}
                      <span className="font-black text-[#241316]">
                        {result.studentName || "Unknown Student"}
                      </span>
                      {result.studentEmail ? ` • ${result.studentEmail}` : ""}
                    </p>
                  )}

                  <p className="text-[#5c4b51] mt-1">
                    Status:{" "}
                    <span className="font-black text-[#241316]">
                      {result.status}
                    </span>
                  </p>
                </div>

                <div className="flex flex-wrap items-center gap-3">
                  <div className="rounded-2xl bg-white border border-[#6f1d2f]/10 px-5 py-3">
                    <p className="text-xs text-[#6f1d2f] font-black">
                      Score
                    </p>

                    <p className="text-2xl font-black">
                      {result.score}/{result.totalMarks}
                    </p>
                  </div>

                  {role === "teacher" && result.status === "pending" && (
                    <Link
                      href="/teacher/grade"
                      className="btn-burgundy px-5 py-3 rounded-2xl font-black"
                    >
                      Grade
                    </Link>
                  )}

                  {role === "teacher" && result.status === "graded" && (
                    <Link
                      href="/teacher/grade"
                      className="btn-cream px-5 py-3 rounded-2xl font-black"
                    >
                      View Grade
                    </Link>
                  )}
                </div>
              </div>
            </div>
          ))}
        </div>
      )}
    </section>
  );
}