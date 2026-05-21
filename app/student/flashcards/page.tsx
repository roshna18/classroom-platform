    "use client";

import { useMemo, useState } from "react";
import ProtectedRoute from "@/components/ProtectedRoute";

type Flashcard = {
  id: number;
  front: string;
  back: string;
};

function buildFlashcardsFromLesson(lesson: string): Flashcard[] {
  const cleanedLines = lesson
    .split("\n")
    .map((line) => line.trim())
    .filter((line) => line.length > 0);

  const cards: Flashcard[] = [];

  cleanedLines.forEach((line, index) => {
    if (line.includes(":")) {
      const [term, ...rest] = line.split(":");
      const definition = rest.join(":").trim();

      if (term.trim() && definition) {
        cards.push({
          id: index + 1,
          front: term.trim(),
          back: definition,
        });
      }
    }
  });

  if (cards.length > 0) {
    return cards;
  }

  return cleanedLines.slice(0, 8).map((line, index) => {
    return {
      id: index + 1,
      front: `Key Point ${index + 1}`,
      back: line,
    };
  });
}

export default function StudentFlashcardsPage() {
  const [lessonText, setLessonText] = useState("");
  const [flashcards, setFlashcards] = useState<Flashcard[]>([]);
  const [activeIndex, setActiveIndex] = useState(0);
  const [showAnswer, setShowAnswer] = useState(false);

  const activeCard = flashcards[activeIndex];

  const progressText = useMemo(() => {
    if (flashcards.length === 0) {
      return "0 / 0";
    }

    return `${activeIndex + 1} / ${flashcards.length}`;
  }, [activeIndex, flashcards.length]);

  function handleGenerateFlashcards() {
    if (!lessonText.trim()) {
      alert("Paste lesson notes first.");
      return;
    }

    const generatedCards = buildFlashcardsFromLesson(lessonText);

    if (generatedCards.length === 0) {
      alert("Could not create flashcards from this lesson.");
      return;
    }

    setFlashcards(generatedCards);
    setActiveIndex(0);
    setShowAnswer(false);
  }

  function handleClear() {
    setLessonText("");
    setFlashcards([]);
    setActiveIndex(0);
    setShowAnswer(false);
  }

  function goPrevious() {
    setActiveIndex((currentIndex) => {
      return Math.max(currentIndex - 1, 0);
    });

    setShowAnswer(false);
  }

  function goNext() {
    setActiveIndex((currentIndex) => {
      return Math.min(currentIndex + 1, flashcards.length - 1);
    });

    setShowAnswer(false);
  }

  return (
    <ProtectedRoute allowedRoles={["student"]}>
      <main className="min-h-screen soft-grid px-6 py-10">
        <section className="max-w-7xl mx-auto">
          <div className="quote-card rounded-[2rem] p-8 md:p-10 shadow-2xl mb-8">
            <div className="flex flex-col lg:flex-row lg:items-end lg:justify-between gap-8">
              <div>
                <p className="text-[#f6d98b] uppercase tracking-[0.25em] text-sm font-black mb-4">
                  Smart Revision
                </p>

                <h1 className="text-5xl md:text-6xl font-black leading-tight mb-4">
                  Make flashcards.
                  <span className="block">Revise faster.</span>
                </h1>

                <p className="text-white/80 text-lg max-w-2xl leading-8">
                  Paste lesson notes and turn them into quick revision cards.
                  Use the cards to test yourself before quizzes.
                </p>
              </div>

              <div className="bg-white/15 border border-white/20 rounded-3xl p-6 max-w-md">
                <p className="text-sm uppercase tracking-[0.22em] text-[#f6d98b] font-black mb-3">
                  Tip
                </p>

                <p className="text-2xl font-black leading-snug">
                  Write notes like “Term: Meaning” for better flashcards.
                </p>
              </div>
            </div>
          </div>

          <div className="grid lg:grid-cols-[0.95fr_1.05fr] gap-8">
            <section className="card-premium rounded-[2rem] p-6 md:p-8">
              <div className="mb-6">
                <h2 className="text-4xl font-black mb-2">Lesson Notes</h2>

                <p className="text-[#5c4b51] leading-7">
                  Paste your lesson summary, textbook notes, or key definitions.
                </p>
              </div>

              <textarea
                className="w-full min-h-[360px] border border-[#6f1d2f]/20 bg-white/80 p-5 rounded-2xl text-lg outline-none focus:ring-4 focus:ring-[#6f1d2f]/15"
                placeholder={`Example:\nPhotosynthesis: The process by which plants make food using sunlight.\nChlorophyll: Green pigment that absorbs light.\nStomata: Tiny openings on leaves for gas exchange.`}
                value={lessonText}
                onChange={(e) => setLessonText(e.target.value)}
              />

              <div className="flex flex-wrap gap-3 mt-5">
                <button
                  type="button"
                  onClick={handleGenerateFlashcards}
                  className="btn-burgundy px-6 py-4 rounded-2xl font-black"
                >
                  Generate Flashcards
                </button>

                <button
                  type="button"
                  onClick={handleClear}
                  className="btn-cream px-6 py-4 rounded-2xl font-black"
                >
                  Clear
                </button>
              </div>
            </section>

            <section className="card-premium rounded-[2rem] p-6 md:p-8">
              <div className="flex flex-col md:flex-row md:items-center md:justify-between gap-4 mb-6">
                <div>
                  <h2 className="text-4xl font-black mb-2">Flashcard Deck</h2>

                  <p className="text-[#5c4b51]">
                    {flashcards.length === 0
                      ? "Your generated flashcards will appear here."
                      : `Card ${progressText}`}
                  </p>
                </div>

                <div className="rounded-full bg-[#f5e7ea] px-5 py-3 text-[#6f1d2f] font-black">
                  {flashcards.length} cards
                </div>
              </div>

              {!activeCard ? (
                <div className="rounded-[2rem] border border-dashed border-[#6f1d2f]/30 bg-[#fffaf3] p-10 text-center min-h-[360px] flex flex-col items-center justify-center">
                  <h3 className="text-3xl font-black mb-3">
                    No flashcards yet
                  </h3>

                  <p className="text-[#5c4b51] max-w-md leading-7">
                    Paste your lesson notes on the left and click generate.
                  </p>
                </div>
              ) : (
                <>
                  <button
                    type="button"
                    onClick={() => setShowAnswer(!showAnswer)}
                    className="w-full min-h-[360px] rounded-[2rem] bg-[#fffaf3] border border-[#6f1d2f]/10 p-8 text-left hover:shadow-lg transition"
                  >
                    <p className="text-xs uppercase tracking-[0.25em] text-[#6f1d2f] font-black mb-5">
                      {showAnswer ? "Answer" : "Question"}
                    </p>

                    <h3 className="text-4xl font-black leading-tight text-[#241316]">
                      {showAnswer ? activeCard.back : activeCard.front}
                    </h3>

                    <p className="text-[#5c4b51] mt-8 font-bold">
                      Click card to {showAnswer ? "hide answer" : "show answer"}
                    </p>
                  </button>

                  <div className="flex flex-col md:flex-row md:items-center md:justify-between gap-4 mt-6">
                    <button
                      type="button"
                      onClick={goPrevious}
                      disabled={activeIndex === 0}
                      className="btn-cream px-6 py-4 rounded-2xl font-black disabled:opacity-50"
                    >
                      Previous
                    </button>

                    <p className="text-[#6f1d2f] font-black">{progressText}</p>

                    <button
                      type="button"
                      onClick={goNext}
                      disabled={activeIndex === flashcards.length - 1}
                      className="btn-burgundy px-6 py-4 rounded-2xl font-black disabled:opacity-50"
                    >
                      Next
                    </button>
                  </div>
                </>
              )}
            </section>
          </div>
        </section>
      </main>
    </ProtectedRoute>
  );
}