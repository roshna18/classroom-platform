"use client";

import { useState } from "react";
import ProtectedRoute from "@/components/ProtectedRoute";
import ReactMarkdown from "react-markdown";
import remarkGfm from "remark-gfm";

type ToolType = "doubt" | "explain" | "flashcards";

export default function StudentAiPage() {
  const [toolType, setToolType] = useState<ToolType>("doubt");
  const [prompt, setPrompt] = useState("");
  const [response, setResponse] = useState("");
  const [loading, setLoading] = useState(false);

  async function handleAskAI(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();

    if (!prompt.trim()) {
      alert("Please enter your doubt or lesson text.");
      return;
    }

    setLoading(true);
    setResponse("");

    try {
      const res = await fetch("/api/ai", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({
          toolType,
          prompt,
        }),
      });

      const data = await res.json();

      if (res.ok) {
        setResponse(data.response || "No response received.");
      } else {
        alert(data.message || "AI failed");
      }
    } catch {
      alert("Something went wrong while asking AI.");
    } finally {
      setLoading(false);
    }
  }

  const helperText =
    toolType === "doubt"
      ? "Ask any doubt from your lesson and get a simple explanation."
      : toolType === "explain"
      ? "Paste a lesson topic or paragraph and get a beginner-friendly explanation."
      : "Paste lesson notes and AI will turn them into revision flashcards.";

  const placeholder =
    toolType === "doubt"
      ? "Example: I don't understand why plants need sunlight for photosynthesis."
      : toolType === "explain"
      ? "Example: Explain photosynthesis in simple words with an example."
      : "Example:\nPhotosynthesis is the process by which plants make food using sunlight.\nChlorophyll absorbs light.\nStomata help in gas exchange.";

  return (
    <ProtectedRoute allowedRoles={["student"]}>
      <main className="min-h-screen soft-grid px-6 py-10">
        <section className="max-w-6xl mx-auto">
          <div className="quote-card rounded-[2rem] p-8 md:p-10 shadow-2xl mb-8">
            <div className="flex flex-col lg:flex-row lg:items-end lg:justify-between gap-8">
              <div>
                <p className="text-[#f6d98b] uppercase tracking-[0.25em] text-sm font-black mb-4">
                  AI Study Assistant
                </p>

                <h1 className="text-5xl md:text-6xl font-black leading-tight mb-4">
                  Ask doubts.
                  <span className="block">Learn with confidence.</span>
                </h1>

                <p className="text-white/80 text-lg max-w-2xl leading-8">
                  Get simple explanations, revision help, and flashcard-style
                  study notes whenever you need support.
                </p>
              </div>

              <div className="bg-white/15 border border-white/20 rounded-3xl p-6 max-w-md">
                <p className="text-sm uppercase tracking-[0.22em] text-[#f6d98b] font-black mb-3">
                  Study Tip
                </p>

                <p className="text-2xl font-black leading-snug">
                  “A clear doubt becomes a clear answer.”
                </p>
              </div>
            </div>
          </div>

          <div className="grid lg:grid-cols-[0.9fr_1.1fr] gap-8">
            <form
              onSubmit={handleAskAI}
              className="card-premium rounded-[2rem] p-6 md:p-8"
            >
              <div className="mb-6">
                <h2 className="text-4xl font-black mb-2">Ask AI</h2>

                <p className="text-[#5c4b51] leading-7">{helperText}</p>
              </div>

              <label className="block font-black text-[#6f1d2f] mb-3">
                Choose AI Tool
              </label>

              <select
                value={toolType}
                onChange={(e) => setToolType(e.target.value as ToolType)}
                className="w-full border border-[#6f1d2f]/20 bg-white/80 p-5 rounded-2xl mb-5 outline-none focus:ring-4 focus:ring-[#6f1d2f]/15"
              >
                <option value="doubt">Ask a Doubt</option>
                <option value="explain">Explain a Lesson</option>
                <option value="flashcards">Make Flashcards</option>
              </select>

              <label className="block font-black text-[#6f1d2f] mb-3">
                Your doubt or lesson text
              </label>

              <textarea
                value={prompt}
                onChange={(e) => setPrompt(e.target.value)}
                placeholder={placeholder}
                className="w-full min-h-72 border border-[#6f1d2f]/20 bg-white/80 p-5 rounded-2xl mb-5 outline-none focus:ring-4 focus:ring-[#6f1d2f]/15"
              />

              <div className="flex flex-wrap gap-3">
                <button
                  disabled={loading}
                  className="btn-burgundy px-8 py-4 rounded-2xl font-black disabled:opacity-60"
                >
                  {loading ? "Thinking..." : "Ask AI"}
                </button>

                <button
                  type="button"
                  onClick={() => {
                    setPrompt("");
                    setResponse("");
                  }}
                  className="btn-cream px-8 py-4 rounded-2xl font-black"
                >
                  Clear
                </button>
              </div>
            </form>

            <section className="card-premium rounded-[2rem] p-6 md:p-8">
              <div className="flex flex-col md:flex-row md:items-start md:justify-between gap-4 mb-6">
                <div>
                  <h2 className="text-4xl font-black mb-2">AI Response</h2>

                  <p className="text-[#5c4b51] leading-7">
                    Your explanation or revision notes will appear here.
                  </p>
                </div>

                {response && (
                  <button
                    type="button"
                    onClick={() => navigator.clipboard.writeText(response)}
                    className="btn-cream px-5 py-3 rounded-2xl font-black"
                  >
                    Copy Notes
                  </button>
                )}
              </div>

              {!response ? (
                <div className="rounded-[2rem] border border-dashed border-[#6f1d2f]/30 bg-[#fffaf3] p-10 min-h-[360px] flex flex-col justify-center">
                  <h3 className="text-3xl font-black mb-3">
                    Waiting for your question
                  </h3>

                  <p className="text-[#5c4b51] leading-7">
                    Choose a tool, type your doubt or lesson notes, and click
                    Ask AI.
                  </p>
                </div>
              ) : (
                <div className="rounded-[2rem] bg-[#fffaf3] border border-[#6f1d2f]/10 p-6 min-h-[360px]">
                  <ReactMarkdown
                    remarkPlugins={[remarkGfm]}
                    components={{
                      h1: ({ children }) => (
                        <h1 className="text-4xl md:text-5xl font-black text-[#6f1d2f] mb-5 mt-4 leading-tight">
                          {children}
                        </h1>
                      ),

                      h2: ({ children }) => (
                        <h2 className="text-3xl md:text-4xl font-black text-[#6f1d2f] mb-4 mt-8 border-b border-[#6f1d2f]/15 pb-3 leading-tight">
                          {children}
                        </h2>
                      ),

                      h3: ({ children }) => (
                        <h3 className="text-2xl font-black text-[#4a0f1d] mb-3 mt-6 leading-snug">
                          {children}
                        </h3>
                      ),

                      p: ({ children }) => (
                        <p className="text-[#4f3f45] leading-8 mb-4">
                          {children}
                        </p>
                      ),

                      ul: ({ children }) => (
                        <ul className="list-disc pl-6 space-y-2 mb-5 text-[#4f3f45]">
                          {children}
                        </ul>
                      ),

                      ol: ({ children }) => (
                        <ol className="list-decimal pl-6 space-y-3 mb-5 text-[#4f3f45]">
                          {children}
                        </ol>
                      ),

                      li: ({ children }) => (
                        <li className="leading-8">{children}</li>
                      ),

                      strong: ({ children }) => (
                        <strong className="font-black text-[#241316]">
                          {children}
                        </strong>
                      ),

                      em: ({ children }) => (
                        <em className="text-[#6f1d2f] font-bold">
                          {children}
                        </em>
                      ),

                      hr: () => (
                        <hr className="my-8 border-[#6f1d2f]/15" />
                      ),

                      blockquote: ({ children }) => (
                        <blockquote className="border-l-4 border-[#6f1d2f] bg-[#f5e7ea] rounded-r-2xl px-5 py-4 my-5 text-[#4a0f1d] font-bold">
                          {children}
                        </blockquote>
                      ),

                      code: ({ children }) => (
                        <code className="rounded-lg bg-[#f5e7ea] px-2 py-1 text-[#6f1d2f] font-bold">
                          {children}
                        </code>
                      ),

                      table: ({ children }) => (
                        <div className="overflow-x-auto my-6 rounded-2xl border border-[#6f1d2f]/10">
                          <table className="w-full text-left">
                            {children}
                          </table>
                        </div>
                      ),

                      thead: ({ children }) => (
                        <thead className="bg-[#f5e7ea] text-[#4a0f1d]">
                          {children}
                        </thead>
                      ),

                      th: ({ children }) => (
                        <th className="p-4 font-black border-b border-[#6f1d2f]/10">
                          {children}
                        </th>
                      ),

                      td: ({ children }) => (
                        <td className="p-4 border-b border-[#6f1d2f]/10 text-[#4f3f45]">
                          {children}
                        </td>
                      ),
                    }}
                  >
                    {response}
                  </ReactMarkdown>
                </div>
              )}
            </section>
          </div>
        </section>
      </main>
    </ProtectedRoute>
  );
}