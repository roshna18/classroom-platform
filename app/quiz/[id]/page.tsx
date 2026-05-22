"use client";

import { useCallback, useEffect, useMemo, useState } from "react";
import { useParams, useRouter } from "next/navigation";
import ProtectedRoute from "@/components/ProtectedRoute";

type QuestionType = "single" | "multiple" | "short" | "long";

type Question = {
  _id: string;
  questionText: string;
  questionType?: QuestionType;
  marks?: number;
  options?: string[];
  correctAnswer?: string;
  correctAnswers?: string[];
};

type Quiz = {
  _id: string;
  title: string;
  description?: string;
  totalMarks?: number;
  classroomId?: string;
  classroomName?: string;
  questions: Question[];
};

type AnswerValue = string | string[];

export default function QuizAttemptPage() {
  const params = useParams();
  const router = useRouter();

  const id = params.id as string;

  const [quiz, setQuiz] = useState<Quiz | null>(null);
  const [answers, setAnswers] = useState<Record<string, AnswerValue>>({});
  const [timeLeft, setTimeLeft] = useState(60);
  const [submitted, setSubmitted] = useState(false);
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState("");

  const totalMarks = useMemo(() => {
    if (!quiz) {
      return 0;
    }

    return (
      quiz.totalMarks ||
      quiz.questions.reduce((sum, question) => {
        return sum + Number(question.marks || 1);
      }, 0)
    );
  }, [quiz]);

  const answeredCount = useMemo(() => {
    if (!quiz) {
      return 0;
    }

    return quiz.questions.filter((question) => {
      const value = answers[question._id];

      if (Array.isArray(value)) {
        return value.length > 0;
      }

      return typeof value === "string" && value.trim() !== "";
    }).length;
  }, [answers, quiz]);

  const progressPercentage = quiz
    ? Math.round((answeredCount / quiz.questions.length) * 100)
    : 0;

  const fetchQuiz = useCallback(async () => {
    try {
      const res = await fetch(`/api/quizzes/${id}`, {
        cache: "no-store",
      });

      const data = await res.json();

      if (!res.ok) {
        setError(data.message || "Failed to fetch quiz");
        return;
      }

      if (!data.questions || !Array.isArray(data.questions)) {
        setError("This quiz has no questions. Please create a new quiz.");
        return;
      }

      setQuiz(data);
    } catch {
      setError("Something went wrong while loading quiz.");
    }
  }, [id]);

useEffect(() => {
  let cancelled = false;

  const timer = window.setTimeout(() => {
    async function fetchQuiz() {
      try {
        const res = await fetch(`/api/quizzes/${id}`, {
          cache: "no-store",
        });

        const data = await res.json();

        if (cancelled) {
          return;
        }

        if (!res.ok) {
          setError(data.message || "Failed to fetch quiz");
          return;
        }

        if (!data.questions || !Array.isArray(data.questions)) {
          setError("This quiz has no questions. Please create a new quiz.");
          return;
        }

        setQuiz(data);
      } catch {
        if (!cancelled) {
          setError("Something went wrong while loading quiz.");
        }
      }
    }

    void fetchQuiz();
  }, 0);

  return () => {
    cancelled = true;
    window.clearTimeout(timer);
  };
}, [id]);
  function handleSingleAnswer(questionId: string, selectedOption: string) {
    setAnswers((previousAnswers) => ({
      ...previousAnswers,
      [questionId]: selectedOption,
    }));
  }

  function handleTextAnswer(questionId: string, value: string) {
    setAnswers((previousAnswers) => ({
      ...previousAnswers,
      [questionId]: value,
    }));
  }

  function handleMultipleAnswer(questionId: string, selectedOption: string) {
    setAnswers((previousAnswers) => {
      const currentAnswers = previousAnswers[questionId];

      const selectedAnswers = Array.isArray(currentAnswers)
        ? currentAnswers
        : [];

      let updatedAnswers: string[];

      if (selectedAnswers.includes(selectedOption)) {
        updatedAnswers = selectedAnswers.filter((answer) => {
          return answer !== selectedOption;
        });
      } else {
        updatedAnswers = [...selectedAnswers, selectedOption];
      }

      return {
        ...previousAnswers,
        [questionId]: updatedAnswers,
      };
    });
  }

  function normalizeText(value: string) {
    return value.trim().toLowerCase();
  }

  function areArraysEqual(a: string[], b: string[]) {
    const sortedA = [...a].sort();
    const sortedB = [...b].sort();

    return (
      sortedA.length === sortedB.length &&
      sortedA.every((value, index) => {
        return value === sortedB[index];
      })
    );
  }

  const handleSubmit = useCallback(async () => {
    if (!quiz) {
      return;
    }

    if (submitted || submitting) {
      return;
    }

    setSubmitted(true);
    setSubmitting(true);

    let totalScore = 0;

    const checkedAnswers = quiz.questions.map((question) => {
      const questionType = question.questionType || "single";
      const marks = Number(question.marks || 1);
      const selectedAnswer = answers[question._id] ?? "";

      let isCorrect = false;
      let awardedMarks = 0;

      if (questionType === "single") {
        isCorrect = selectedAnswer === question.correctAnswer;

        if (isCorrect) {
          awardedMarks = marks;
        }
      }

      if (questionType === "multiple") {
        const selectedAnswers = Array.isArray(selectedAnswer)
          ? selectedAnswer
          : [];

        const correctAnswers = question.correctAnswers || [];

        isCorrect = areArraysEqual(selectedAnswers, correctAnswers);

        if (isCorrect) {
          awardedMarks = marks;
        }
      }

      if (questionType === "short") {
        const typedAnswer =
          typeof selectedAnswer === "string" ? selectedAnswer : "";

        isCorrect =
          normalizeText(typedAnswer) ===
          normalizeText(question.correctAnswer || "");

        if (isCorrect) {
          awardedMarks = marks;
        }
      }

      if (questionType === "long") {
        isCorrect = false;
        awardedMarks = 0;
      }

      totalScore += awardedMarks;

      return {
        questionId: question._id,
        questionText: question.questionText,
        questionType,
        selectedAnswer,
        correctAnswer: question.correctAnswer || "",
        correctAnswers: question.correctAnswers || [],
        isCorrect,
        awardedMarks,
        marks,
        teacherFeedback: "",
      };
    });

    try {
      const res = await fetch("/api/results", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({
      quizId: quiz._id,
      quizTitle: quiz.title,
      classroomId: quiz.classroomId || "",
      classroomName: quiz.classroomName || "",
      score: totalScore,
      totalMarks,
      totalQuestions: quiz.questions.length,
      answers: checkedAnswers,
    }),
      });

      const data = await res.json();

      if (!res.ok) {
        console.log("RESULT SAVE ERROR:", data);
        alert(data.message || "Failed to save result");
        setSubmitted(false);
        return;
      }

      alert("Quiz submitted successfully. Your teacher will grade it soon.");
      router.push("/");
    } catch {
      alert("Something went wrong while submitting quiz.");
      setSubmitted(false);
    } finally {
      setSubmitting(false);
    }
  }, [answers, quiz, router, submitted, submitting, totalMarks]);

  useEffect(() => {
    if (!quiz || submitted || submitting) {
      return;
    }

    const timer = window.setTimeout(() => {
      if (timeLeft <= 0) {
        void handleSubmit();
        return;
      }

      setTimeLeft((previousTime) => {
        return previousTime - 1;
      });
    }, 1000);

    return () => {
      window.clearTimeout(timer);
    };
  }, [quiz, submitted, submitting, timeLeft, handleSubmit]);

  if (error) {
    return (
      <ProtectedRoute allowedRoles={["student"]}>
        <main className="min-h-screen soft-grid px-6 py-10">
          <section className="max-w-4xl mx-auto">
            <div className="rounded-[2rem] border border-red-200 bg-red-50 p-8 text-red-700 font-bold">
              {error}
            </div>
          </section>
        </main>
      </ProtectedRoute>
    );
  }

  if (!quiz) {
    return (
      <ProtectedRoute allowedRoles={["student"]}>
        <main className="min-h-screen soft-grid px-6 py-10">
          <section className="max-w-4xl mx-auto">
            <div className="card-premium rounded-[2rem] p-8">
              <p className="text-[#6f1d2f] font-black">Loading quiz...</p>
            </div>
          </section>
        </main>
      </ProtectedRoute>
    );
  }

  return (
    <ProtectedRoute allowedRoles={["student"]}>
      <main className="min-h-screen soft-grid px-6 py-10">
        <section className="max-w-5xl mx-auto">
          <div className="quote-card rounded-[2rem] p-8 md:p-10 shadow-2xl mb-8">
            <div className="flex flex-col lg:flex-row lg:items-end lg:justify-between gap-8">
              <div>
                <p className="text-[#f6d98b] uppercase tracking-[0.25em] text-sm font-black mb-4">
                  Quiz Attempt
                </p>

                <h1 className="text-5xl md:text-6xl font-black leading-tight mb-4">
                  {quiz.title}
                </h1>

                <p className="text-white/80 text-lg max-w-2xl leading-8">
                  {quiz.description ||
                    "Read each question carefully and submit when you are ready."}
                </p>
              </div>

              <div
                className={`rounded-3xl p-6 min-w-[240px] border ${
                  timeLeft <= 10
                    ? "bg-red-100 border-red-200 text-red-700"
                    : "bg-white/15 border-white/20 text-white"
                }`}
              >
                <p
                  className={`text-sm uppercase tracking-[0.22em] font-black mb-3 ${
                    timeLeft <= 10 ? "text-red-700" : "text-[#f6d98b]"
                  }`}
                >
                  Time Left
                </p>

                <p className="text-6xl font-black">{timeLeft}s</p>

                <p className={timeLeft <= 10 ? "text-red-700" : "text-white/70"}>
                  {totalMarks} marks • {quiz.questions.length} questions
                </p>
              </div>
            </div>
          </div>

          <section className="card-premium rounded-[2rem] p-6 mb-8">
            <div className="flex flex-col md:flex-row md:items-center md:justify-between gap-4 mb-4">
              <div>
                <p className="text-[#6f1d2f] font-black">Progress</p>
                <p className="text-[#5c4b51]">
                  Answered {answeredCount} of {quiz.questions.length} questions
                </p>
              </div>

              <p className="text-3xl font-black text-[#6f1d2f]">
                {progressPercentage}%
              </p>
            </div>

            <div className="h-4 rounded-full bg-[#eadde0] overflow-hidden">
              <div
                className="h-full rounded-full bg-[#6f1d2f] transition-all"
                style={{ width: `${progressPercentage}%` }}
              />
            </div>
          </section>

          <div className="space-y-6">
            {quiz.questions.map((question, index) => {
              const questionType = question.questionType || "single";
              const options = question.options || [];
              const selectedAnswer = answers[question._id];

              return (
                <section
                  key={question._id}
                  className="card-premium p-6 md:p-8 rounded-[2rem]"
                >
                  <div className="flex flex-col md:flex-row md:items-start md:justify-between gap-4 mb-6">
                    <div>
                      <p className="text-xs uppercase tracking-[0.22em] text-[#6f1d2f] font-black mb-2">
                        Question {index + 1} • {questionType}
                      </p>

                      <h2 className="text-2xl md:text-3xl font-black leading-snug">
                        {question.questionText}
                      </h2>
                    </div>

                    <span className="rounded-full bg-[#fff3cf] px-4 py-2 text-sm font-black text-[#9a6a00] shrink-0">
                      {question.marks || 1} marks
                    </span>
                  </div>

                  {questionType === "single" && (
                    <div className="space-y-3">
                      {options.map((option, optionIndex) => (
                        <label
                          key={optionIndex}
                          className={`block rounded-2xl border p-4 cursor-pointer transition ${
                            selectedAnswer === option
                              ? "border-[#6f1d2f] bg-[#f5e7ea]"
                              : "border-[#6f1d2f]/10 bg-white/70 hover:bg-[#fffaf3]"
                          }`}
                        >
                          <input
                            type="radio"
                            name={question._id}
                            value={option}
                            className="mr-3 accent-[#6f1d2f]"
                            disabled={submitted}
                            checked={selectedAnswer === option}
                            onChange={() =>
                              handleSingleAnswer(question._id, option)
                            }
                          />

                          <span className="font-bold">{option}</span>
                        </label>
                      ))}
                    </div>
                  )}

                  {questionType === "multiple" && (
                    <div className="space-y-3">
                      {options.map((option, optionIndex) => {
                        const selectedAnswers = Array.isArray(selectedAnswer)
                          ? selectedAnswer
                          : [];

                        const checked = selectedAnswers.includes(option);

                        return (
                          <label
                            key={optionIndex}
                            className={`block rounded-2xl border p-4 cursor-pointer transition ${
                              checked
                                ? "border-[#6f1d2f] bg-[#f5e7ea]"
                                : "border-[#6f1d2f]/10 bg-white/70 hover:bg-[#fffaf3]"
                            }`}
                          >
                            <input
                              type="checkbox"
                              value={option}
                              className="mr-3 accent-[#6f1d2f]"
                              disabled={submitted}
                              checked={checked}
                              onChange={() =>
                                handleMultipleAnswer(question._id, option)
                              }
                            />

                            <span className="font-bold">{option}</span>
                          </label>
                        );
                      })}
                    </div>
                  )}

                  {questionType === "short" && (
                    <input
                      className="w-full border border-[#6f1d2f]/20 bg-white/80 p-5 rounded-2xl outline-none focus:ring-4 focus:ring-[#6f1d2f]/15"
                      placeholder="Type your short answer"
                      disabled={submitted}
                      value={
                        typeof selectedAnswer === "string"
                          ? selectedAnswer
                          : ""
                      }
                      onChange={(e) =>
                        handleTextAnswer(question._id, e.target.value)
                      }
                    />
                  )}

                  {questionType === "long" && (
                    <textarea
                      className="w-full min-h-40 border border-[#6f1d2f]/20 bg-white/80 p-5 rounded-2xl outline-none focus:ring-4 focus:ring-[#6f1d2f]/15"
                      placeholder="Write your paragraph answer"
                      disabled={submitted}
                      value={
                        typeof selectedAnswer === "string"
                          ? selectedAnswer
                          : ""
                      }
                      onChange={(e) =>
                        handleTextAnswer(question._id, e.target.value)
                      }
                    />
                  )}
                </section>
              );
            })}
          </div>

          <div className="sticky bottom-6 z-30 mt-8">
            <div className="card-premium rounded-[2rem] p-4 flex flex-col md:flex-row md:items-center md:justify-between gap-4">
              <div>
                <p className="text-sm text-[#6f1d2f] font-black">
                  {answeredCount}/{quiz.questions.length} answered •{" "}
                  {totalMarks} marks
                </p>

                <p className="text-[#5c4b51]">
                  Submit when you are done. Long answers may need teacher
                  grading.
                </p>
              </div>

              <button
                type="button"
                onClick={() => void handleSubmit()}
                disabled={submitted || submitting}
                className={`px-6 py-4 rounded-2xl font-black transition ${
                  submitted || submitting
                    ? "bg-gray-300 text-gray-600 cursor-not-allowed"
                    : "btn-burgundy"
                }`}
              >
                {submitting
                  ? "Submitting..."
                  : submitted
                  ? "Submitted"
                  : "Submit Quiz"}
              </button>
            </div>
          </div>
        </section>
      </main>
    </ProtectedRoute>
  );
}