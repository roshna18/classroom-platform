"use client";

import { useMemo, useState } from "react";
import QuizCard from "./QuizCard";

type Quiz = {
  _id: string;
  title: string;
  description?: string;
  joinCode?: string;
  totalMarks?: number;
  questions: unknown[];
};

export default function QuizSearchList({ quizzes }: { quizzes: Quiz[] }) {
  const [search, setSearch] = useState("");

  const filteredQuizzes = useMemo(() => {
    const searchText = search.trim().toLowerCase();

    if (!searchText) {
      return quizzes;
    }

    return quizzes.filter((quiz) => {
      const title = quiz.title.toLowerCase();
      const description = quiz.description?.toLowerCase() || "";
      const joinCode = quiz.joinCode?.toLowerCase() || "";

      return (
        title.includes(searchText) ||
        description.includes(searchText) ||
        joinCode.includes(searchText)
      );
    });
  }, [quizzes, search]);

  return (
    <section>
      <div className="card-premium p-6 rounded-[2rem] mb-8">
        <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-5">
          <div>
            <p className="text-xs uppercase tracking-[0.22em] text-[#6f1d2f] font-black mb-2">
              Quiz Library
            </p>

            <h2 className="text-3xl font-black text-[#241316]">
              Find the right quiz faster
            </h2>

            <p className="text-[#5c4b51] mt-2">
              Search by title, description, or teacher join code.
            </p>
          </div>

          <div className="w-full lg:max-w-md">
            <label className="block text-sm font-black text-[#241316] mb-2">
              Search quizzes
            </label>

            <input
              type="text"
              placeholder="Try: science, chapter 1, ABC123..."
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              className="w-full rounded-2xl border border-[#6f1d2f]/20 bg-white px-5 py-4 font-semibold text-[#241316] outline-none transition focus:ring-4 focus:ring-[#6f1d2f]/10"
            />

            <p className="text-xs text-[#5c4b51] mt-2">
              Showing {filteredQuizzes.length} of {quizzes.length} quizzes
            </p>
          </div>
        </div>
      </div>

      {filteredQuizzes.length === 0 ? (
        <div className="card-premium p-10 rounded-[2rem] text-center">
          <div className="mx-auto mb-5 grid h-16 w-16 place-items-center rounded-3xl bg-[#f5e7ea] text-3xl">
            ?
          </div>

          <h3 className="text-3xl font-black mb-3">No quizzes found</h3>

          <p className="text-[#5c4b51] max-w-xl mx-auto">
            Try a different keyword, title, description, or join code.
          </p>
        </div>
      ) : (
        <div className="grid md:grid-cols-2 xl:grid-cols-3 gap-6">
          {filteredQuizzes.map((quiz) => (
            <QuizCard key={quiz._id} quiz={quiz} />
          ))}
        </div>
      )}
    </section>
  );
}