"use client";

import { useState } from "react";

type ClassroomAIHelperProps = {
  classroomName: string;
  subject?: string;
  role: "teacher" | "student";
};

export default function ClassroomAIHelper({
  classroomName,
  subject,
  role,
}: ClassroomAIHelperProps) {
  const [question, setQuestion] = useState("");
  const [answer, setAnswer] = useState("");
  const [asking, setAsking] = useState(false);

  async function handleAskAI(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();

    if (!question.trim()) {
      alert("Please type your doubt first.");
      return;
    }

    setAsking(true);
    setAnswer("");

    try {
      const res = await fetch("/api/ai/classroom-doubt", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({
          question: question.trim(),
          classroomName,
          subject: subject || "General",
          role,
        }),
      });

      const data = await res.json();

      if (!res.ok) {
        alert(data.message || "AI failed to answer.");
        return;
      }

      setAnswer(data.answer || "No answer generated.");
    } catch {
      alert("Something went wrong while asking AI.");
    } finally {
      setAsking(false);
    }
  }

  return (
    <section className="card-premium rounded-[2rem] p-6 md:p-8">
      <div className="mb-6">
        <p className="text-[#6f1d2f] uppercase tracking-[0.22em] text-xs font-black mb-2">
          AI Study Assistant
        </p>

        <h2 className="text-4xl font-black">
          {role === "teacher" ? "AI Teaching Helper" : "Ask AI Doubt"}
        </h2>

        <p className="text-[#5c4b51] mt-2">
          {role === "teacher"
            ? "Generate explanations, examples, and quick teaching support for this classroom."
            : "Ask doubts related to this classroom and get a simple explanation."}
        </p>
      </div>

      <form onSubmit={handleAskAI} className="space-y-4">
        <textarea
          value={question}
          onChange={(e) => setQuestion(e.target.value)}
          rows={4}
          placeholder={
            role === "teacher"
              ? "Example: Explain recursion with a classroom-friendly example..."
              : "Example: I don't understand binary search..."
          }
          className="w-full border border-[#6f1d2f]/20 bg-white/80 p-5 rounded-2xl outline-none focus:ring-4 focus:ring-[#6f1d2f]/15"
        />

        <button
          disabled={asking}
          className="btn-burgundy px-6 py-3 rounded-2xl font-black disabled:opacity-60"
        >
          {asking ? "Thinking..." : "Ask AI"}
        </button>
      </form>

      {answer && (
        <div className="mt-6 rounded-3xl bg-[#fffaf3] border border-[#6f1d2f]/10 p-5">
          <p className="text-[#6f1d2f] uppercase tracking-[0.18em] text-xs font-black mb-3">
            AI Response
          </p>

          <p className="text-[#241316] leading-8 whitespace-pre-wrap">
            {answer}
          </p>
        </div>
      )}
    </section>
  );
}