  "use client";

  import { useState } from "react";
  import ProtectedRoute from "@/components/ProtectedRoute";
  import ReactMarkdown from "react-markdown";
  import remarkGfm from "remark-gfm";

  export default function TeacherAiPage() {
    const [toolType, setToolType] = useState("question-generator");
    const [prompt, setPrompt] = useState("");
    const [response, setResponse] = useState("");
    const [loading, setLoading] = useState(false);

    async function handleAskAI(e: React.FormEvent<HTMLFormElement>) {
      e.preventDefault();

      if (!prompt.trim()) {
        alert("Please enter a topic or lesson text.");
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
          setResponse(data.response);
        } else {
          alert(data.message || "AI failed");
        }
      } catch {
        alert("Something went wrong");
      } finally {
        setLoading(false);
      }
    }

    return (
      <ProtectedRoute allowedRoles={["teacher"]}>
        <main className="min-h-screen soft-grid px-6 py-10">
          <section className="max-w-5xl mx-auto">
            <div className="quote-card rounded-[2rem] p-8 md:p-10 shadow-2xl mb-8">
              <p className="text-[#f6d98b] uppercase tracking-[0.25em] text-sm font-black mb-4">
                AI Teaching Assistant
              </p>

              <h1 className="text-5xl md:text-6xl font-black leading-tight mb-4">
                Generate better questions.
                <span className="block">Teach with less effort.</span>
              </h1>

              <p className="text-white/80 text-lg max-w-2xl leading-8">
                Create quiz questions, summaries, revision notes, and classroom
                materials with AI.
              </p>
            </div>

            <form
              onSubmit={handleAskAI}
              className="card-premium rounded-[2rem] p-6 md:p-8 mb-8"
            >
              <label className="block font-black text-[#6f1d2f] mb-3">
                Choose AI Tool
              </label>

              <select
                value={toolType}
                onChange={(e) => setToolType(e.target.value)}
                className="w-full border border-[#6f1d2f]/20 bg-white/80 p-5 rounded-2xl mb-5 outline-none focus:ring-4 focus:ring-[#6f1d2f]/15"
              >
                <option value="question-generator">
                  Generate Quiz Questions
                </option>
                <option value="summary">Generate Lesson Summary</option>
                <option value="flashcards">Generate Flashcards</option>
              </select>

              <label className="block font-black text-[#6f1d2f] mb-3">
                Topic or lesson content
              </label>

              <textarea
                value={prompt}
                onChange={(e) => setPrompt(e.target.value)}
                placeholder="Example: Class 5 chapter on plants and animals..."
                className="w-full min-h-56 border border-[#6f1d2f]/20 bg-white/80 p-5 rounded-2xl mb-5 outline-none focus:ring-4 focus:ring-[#6f1d2f]/15"
              />

              <button
                disabled={loading}
                className="btn-burgundy px-8 py-4 rounded-2xl font-black disabled:bg-gray-400"
              >
                {loading ? "Generating..." : "Generate"}
              </button>
            </form>

            {response && (
  <section className="card-premium rounded-[2rem] p-6 md:p-8">
    <div className="flex flex-col md:flex-row md:items-center md:justify-between gap-4 mb-6">
      <div>
        <p className="text-[#6f1d2f] uppercase tracking-[0.2em] text-sm font-black mb-2">
          Generated Content
        </p>

        <h2 className="text-4xl font-black text-[#241316]">
          AI Output
        </h2>
      </div>

      <button
        type="button"
        onClick={() => navigator.clipboard.writeText(response)}
        className="btn-cream px-5 py-3 rounded-2xl font-black"
      >
        Copy Output
      </button>
    </div>

    <div className="prose prose-lg max-w-none">
      <ReactMarkdown
        remarkPlugins={[remarkGfm]}
        components={{
          h1: ({ children }) => (
            <h1 className="text-5xl font-black text-[#6f1d2f] mb-5 mt-8">
              {children}
            </h1>
          ),
          h2: ({ children }) => (
            <h2 className="text-4xl font-black text-[#6f1d2f] mb-4 mt-8 border-b border-[#6f1d2f]/15 pb-3">
              {children}
            </h2>
          ),
          h3: ({ children }) => (
            <h3 className="text-2xl font-black text-[#4a0f1d] mb-3 mt-6">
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
          hr: () => (
            <hr className="my-8 border-[#6f1d2f]/15" />
          ),
          code: ({ children }) => (
            <code className="rounded-lg bg-[#f5e7ea] px-2 py-1 text-[#6f1d2f] font-bold">
              {children}
            </code>
          ),
        }}
      >
        {response}
      </ReactMarkdown>
    </div>
  </section>
)}
          </section>
        </main>
      </ProtectedRoute>
    );
  }