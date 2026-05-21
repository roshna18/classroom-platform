"use client";

import { useEffect, useState } from "react";
import { useParams, useRouter } from "next/navigation";
import ProtectedRoute from "@/components/ProtectedRoute";

type QuestionType = "single" | "multiple" | "short" | "long";

type Question = {
  _id?: string;
  questionText: string;
  questionType: QuestionType;
  marks: number;
  options: string[];
  correctAnswer: string;
  correctAnswers: string[];
};

type Quiz = {
  _id: string;
  title: string;
  description?: string;
  totalMarks?: number;
  questions: Question[];
};

type UpdateQuizResponse = {
  message?: string;
};

function createEmptyQuestion(): Question {
  return {
    questionText: "",
    questionType: "single",
    marks: 1,
    options: ["", "", "", ""],
    correctAnswer: "",
    correctAnswers: [],
  };
}

function normalizeQuestion(question: Partial<Question>): Question {
  return {
    _id: question._id,
    questionText: question.questionText || "",
    questionType: question.questionType || "single",
    marks: question.marks || 1,
    options:
      question.questionType === "short" || question.questionType === "long"
        ? []
        : question.options && question.options.length > 0
        ? question.options
        : ["", "", "", ""],
    correctAnswer: question.correctAnswer || "",
    correctAnswers: question.correctAnswers || [],
  };
}

export default function EditQuizPage() {
  const params = useParams();
  const router = useRouter();

  const id = params.id as string;

  const [title, setTitle] = useState("");
  const [description, setDescription] = useState("");
  const [questions, setQuestions] = useState<Question[]>([]);

  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);

  const totalMarks = questions.reduce((sum, question) => {
    return sum + Number(question.marks || 0);
  }, 0);

  useEffect(() => {
    let cancelled = false;

    async function fetchQuiz() {
      try {
        const res = await fetch(`/api/quizzes/${id}`, {
          cache: "no-store",
        });

        const data: Quiz = await res.json();

        if (cancelled) {
          return;
        }

        if (!res.ok) {
          alert("Failed to load quiz");
          router.push("/quizzes");
          return;
        }

        setTitle(data.title || "");
        setDescription(data.description || "");
        setQuestions((data.questions || []).map(normalizeQuestion));
      } catch {
        if (!cancelled) {
          alert("Something went wrong while loading quiz.");
          router.push("/quizzes");
        }
      } finally {
        if (!cancelled) {
          setLoading(false);
        }
      }
    }

    const timer = setTimeout(() => {
      void fetchQuiz();
    }, 0);

    return () => {
      cancelled = true;
      clearTimeout(timer);
    };
  }, [id, router]);

  function updateQuestion(
    index: number,
    field: keyof Question,
    value: string | number | string[]
  ) {
    setQuestions((previousQuestions) => {
      const updatedQuestions = [...previousQuestions];

      updatedQuestions[index] = {
        ...updatedQuestions[index],
        [field]: value,
      };

      return updatedQuestions;
    });
  }

  function updateQuestionType(index: number, questionType: QuestionType) {
    setQuestions((previousQuestions) => {
      const updatedQuestions = [...previousQuestions];
      const currentQuestion = updatedQuestions[index];

      if (questionType === "single") {
        updatedQuestions[index] = {
          ...currentQuestion,
          questionType,
          options:
            currentQuestion.options.length > 0
              ? currentQuestion.options
              : ["", "", "", ""],
          correctAnswer: "",
          correctAnswers: [],
        };
      }

      if (questionType === "multiple") {
        updatedQuestions[index] = {
          ...currentQuestion,
          questionType,
          options:
            currentQuestion.options.length > 0
              ? currentQuestion.options
              : ["", "", "", ""],
          correctAnswer: "",
          correctAnswers: [],
        };
      }

      if (questionType === "short") {
        updatedQuestions[index] = {
          ...currentQuestion,
          questionType,
          options: [],
          correctAnswer: "",
          correctAnswers: [],
        };
      }

      if (questionType === "long") {
        updatedQuestions[index] = {
          ...currentQuestion,
          questionType,
          options: [],
          correctAnswer: "",
          correctAnswers: [],
        };
      }

      return updatedQuestions;
    });
  }

  function updateOption(
    questionIndex: number,
    optionIndex: number,
    value: string
  ) {
    setQuestions((previousQuestions) => {
      const updatedQuestions = [...previousQuestions];

      const updatedOptions = [...updatedQuestions[questionIndex].options];
      updatedOptions[optionIndex] = value;

      const question = {
        ...updatedQuestions[questionIndex],
        options: updatedOptions,
      };

      if (
        question.questionType === "single" &&
        question.correctAnswer &&
        !question.options.includes(question.correctAnswer)
      ) {
        question.correctAnswer = "";
      }

      if (question.questionType === "multiple") {
        question.correctAnswers = question.correctAnswers.filter((answer) =>
          question.options.includes(answer)
        );
      }

      updatedQuestions[questionIndex] = question;

      return updatedQuestions;
    });
  }

  function toggleCorrectAnswer(questionIndex: number, option: string) {
    if (!option.trim()) {
      return;
    }

    setQuestions((previousQuestions) => {
      const updatedQuestions = [...previousQuestions];
      const question = { ...updatedQuestions[questionIndex] };

      if (question.correctAnswers.includes(option)) {
        question.correctAnswers = question.correctAnswers.filter((answer) => {
          return answer !== option;
        });
      } else {
        question.correctAnswers = [...question.correctAnswers, option];
      }

      updatedQuestions[questionIndex] = question;

      return updatedQuestions;
    });
  }

  function addQuestion() {
    setQuestions((previousQuestions) => [
      ...previousQuestions,
      createEmptyQuestion(),
    ]);
  }

  function removeQuestion(index: number) {
    setQuestions((previousQuestions) =>
      previousQuestions.filter((_, i) => {
        return i !== index;
      })
    );
  }

  async function handleSubmit(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();

    if (saving) {
      return;
    }

    if (!title.trim()) {
      alert("Please enter a quiz title.");
      return;
    }

    for (const question of questions) {
      if (!question.questionText.trim()) {
        alert("Please enter text for every question.");
        return;
      }

      if (Number(question.marks) < 1) {
        alert("Every question must have at least 1 mark.");
        return;
      }

      if (
        (question.questionType === "single" ||
          question.questionType === "multiple") &&
        question.options.filter((option) => option.trim() !== "").length < 2
      ) {
        alert("MCQ questions need at least two options.");
        return;
      }

      if (question.questionType === "single" && !question.correctAnswer) {
        alert("Please select the correct answer for all single MCQ questions.");
        return;
      }

      if (
        question.questionType === "multiple" &&
        question.correctAnswers.length === 0
      ) {
        alert(
          "Please select at least one correct answer for all multiple correct questions."
        );
        return;
      }

      if (question.questionType === "short" && !question.correctAnswer.trim()) {
        alert("Please enter correct answer for all short answer questions.");
        return;
      }
    }

    const cleanedQuestions = questions.map((question) => {
      if (question.questionType === "single") {
        return {
          ...question,
          questionText: question.questionText.trim(),
          options: question.options.filter((option) => option.trim() !== ""),
          correctAnswer: question.correctAnswer.trim(),
          correctAnswers: [],
          marks: Number(question.marks),
        };
      }

      if (question.questionType === "multiple") {
        return {
          ...question,
          questionText: question.questionText.trim(),
          options: question.options.filter((option) => option.trim() !== ""),
          correctAnswer: "",
          correctAnswers: question.correctAnswers,
          marks: Number(question.marks),
        };
      }

      if (question.questionType === "short") {
        return {
          ...question,
          questionText: question.questionText.trim(),
          options: [],
          correctAnswer: question.correctAnswer.trim(),
          correctAnswers: [],
          marks: Number(question.marks),
        };
      }

      return {
        ...question,
        questionText: question.questionText.trim(),
        options: [],
        correctAnswer: "",
        correctAnswers: [],
        marks: Number(question.marks),
      };
    });

    const quizData = {
      title: title.trim(),
      description: description.trim(),
      totalMarks,
      questions: cleanedQuestions,
    };

    setSaving(true);

    try {
      const res = await fetch(`/api/quizzes/${id}`, {
        method: "PUT",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify(quizData),
      });

      let data: UpdateQuizResponse = {};

      try {
        data = await res.json();
      } catch {
        data = {};
      }

      if (res.ok) {
        alert("Quiz updated successfully");
        router.push("/quizzes");
        router.refresh();
      } else {
        alert(data.message || "Failed to update quiz");
        setSaving(false);
      }
    } catch {
      alert("Something went wrong while updating quiz");
      setSaving(false);
    }
  }

  if (loading) {
    return (
      <ProtectedRoute allowedRoles={["teacher"]}>
        <main className="min-h-screen soft-grid px-6 py-10">
          <section className="max-w-6xl mx-auto">
            <div className="card-premium rounded-[2rem] p-8">
              <p className="text-[#6f1d2f] font-black">Loading quiz...</p>
            </div>
          </section>
        </main>
      </ProtectedRoute>
    );
  }

  return (
    <ProtectedRoute allowedRoles={["teacher"]}>
      <main className="min-h-screen soft-grid px-6 py-10">
        <section className="max-w-6xl mx-auto">
          <div className="quote-card rounded-[2rem] p-8 md:p-10 shadow-2xl mb-8">
            <div className="flex flex-col lg:flex-row lg:items-end lg:justify-between gap-8">
              <div>
                <p className="text-[#f6d98b] uppercase tracking-[0.25em] text-sm font-black mb-4">
                  Quiz Editor
                </p>

                <h1 className="text-5xl md:text-6xl font-black leading-tight mb-4">
                  Refine your quiz.
                  <span className="block">Improve the learning path.</span>
                </h1>

                <p className="text-white/80 text-lg max-w-2xl leading-8">
                  Update questions, adjust marks, and improve answer keys before
                  students attempt the quiz.
                </p>
              </div>

              <div className="bg-white/15 border border-white/20 rounded-3xl p-6 min-w-[240px]">
                <p className="text-sm uppercase tracking-[0.22em] text-[#f6d98b] font-black mb-3">
                  Total Marks
                </p>

                <p className="text-6xl font-black">{totalMarks}</p>

                <p className="text-white/70 mt-2">
                  Across {questions.length} question
                  {questions.length === 1 ? "" : "s"}
                </p>
              </div>
            </div>
          </div>

          <form onSubmit={handleSubmit} className="space-y-8">
            <section className="card-premium p-6 md:p-8 rounded-[2rem]">
              <div className="mb-6">
                <h2 className="text-4xl font-black mb-2">Quiz Details</h2>
                <p className="text-[#5c4b51]">
                  Update the title and description students will see.
                </p>
              </div>

              <div className="grid gap-4">
                <input
                  className="w-full border border-[#6f1d2f]/20 bg-white/80 p-5 rounded-2xl text-lg outline-none focus:ring-4 focus:ring-[#6f1d2f]/15"
                  placeholder="Quiz title"
                  value={title}
                  onChange={(e) => setTitle(e.target.value)}
                  required
                />

                <textarea
                  className="w-full min-h-32 border border-[#6f1d2f]/20 bg-white/80 p-5 rounded-2xl text-lg outline-none focus:ring-4 focus:ring-[#6f1d2f]/15"
                  placeholder="Quiz description"
                  value={description}
                  onChange={(e) => setDescription(e.target.value)}
                />
              </div>
            </section>

            {questions.map((question, questionIndex) => (
              <section
                key={question._id || questionIndex}
                className="card-premium p-6 md:p-8 rounded-[2rem]"
              >
                <div className="flex flex-col md:flex-row md:items-center md:justify-between gap-4 mb-6">
                  <div>
                    <p className="text-xs uppercase tracking-[0.22em] text-[#6f1d2f] font-black mb-2">
                      Question {questionIndex + 1}
                    </p>

                    <h2 className="text-3xl font-black">
                      {question.questionType === "single" &&
                        "Single Correct MCQ"}
                      {question.questionType === "multiple" &&
                        "Multiple Correct MCQ"}
                      {question.questionType === "short" && "Short Answer"}
                      {question.questionType === "long" &&
                        "Long Paragraph Answer"}
                    </h2>
                  </div>

                  {questions.length > 1 && (
                    <button
                      type="button"
                      onClick={() => removeQuestion(questionIndex)}
                      disabled={saving}
                      className="rounded-2xl bg-red-50 px-5 py-3 font-black text-red-700 hover:bg-red-100 transition disabled:opacity-60 disabled:cursor-not-allowed"
                    >
                      Remove
                    </button>
                  )}
                </div>

                <div className="grid md:grid-cols-2 gap-4 mb-4">
                  <select
                    className="w-full border border-[#6f1d2f]/20 bg-white/80 p-5 rounded-2xl outline-none focus:ring-4 focus:ring-[#6f1d2f]/15"
                    value={question.questionType}
                    onChange={(e) =>
                      updateQuestionType(
                        questionIndex,
                        e.target.value as QuestionType
                      )
                    }
                    disabled={saving}
                  >
                    <option value="single">Single Correct MCQ</option>
                    <option value="multiple">Multiple Correct MCQ</option>
                    <option value="short">Short Answer</option>
                    <option value="long">Long Paragraph Answer</option>
                  </select>

                  <input
                    className="w-full border border-[#6f1d2f]/20 bg-white/80 p-5 rounded-2xl outline-none focus:ring-4 focus:ring-[#6f1d2f]/15"
                    type="number"
                    min="1"
                    placeholder="Marks"
                    value={question.marks}
                    onChange={(e) =>
                      updateQuestion(
                        questionIndex,
                        "marks",
                        Number(e.target.value)
                      )
                    }
                    disabled={saving}
                    required
                  />
                </div>

                <input
                  className="w-full border border-[#6f1d2f]/20 bg-white/80 p-5 rounded-2xl text-lg mb-4 outline-none focus:ring-4 focus:ring-[#6f1d2f]/15"
                  placeholder="Enter question"
                  value={question.questionText}
                  onChange={(e) =>
                    updateQuestion(
                      questionIndex,
                      "questionText",
                      e.target.value
                    )
                  }
                  disabled={saving}
                  required
                />

                {(question.questionType === "single" ||
                  question.questionType === "multiple") && (
                  <div className="grid md:grid-cols-2 gap-4">
                    {question.options.map((option, optionIndex) => (
                      <input
                        key={optionIndex}
                        className="w-full border border-[#6f1d2f]/20 bg-white/80 p-4 rounded-2xl outline-none focus:ring-4 focus:ring-[#6f1d2f]/15"
                        placeholder={`Option ${optionIndex + 1}`}
                        value={option}
                        onChange={(e) =>
                          updateOption(
                            questionIndex,
                            optionIndex,
                            e.target.value
                          )
                        }
                        disabled={saving}
                        required
                      />
                    ))}
                  </div>
                )}

                {question.questionType === "single" && (
                  <div className="mt-5 rounded-2xl bg-[#f5e7ea] p-5">
                    <p className="text-sm font-black text-[#6f1d2f] mb-3">
                      Select the correct answer
                    </p>

                    <select
                      className="w-full border border-[#6f1d2f]/20 bg-white p-4 rounded-2xl outline-none focus:ring-4 focus:ring-[#6f1d2f]/15"
                      value={question.correctAnswer}
                      onChange={(e) =>
                        updateQuestion(
                          questionIndex,
                          "correctAnswer",
                          e.target.value
                        )
                      }
                      disabled={saving}
                      required
                    >
                      <option value="">Select correct answer</option>

                      {question.options.map((option, optionIndex) => (
                        <option key={optionIndex} value={option}>
                          {option || `Option ${optionIndex + 1}`}
                        </option>
                      ))}
                    </select>
                  </div>
                )}

                {question.questionType === "multiple" && (
                  <div className="mt-5 rounded-2xl bg-[#f5e7ea] p-5">
                    <p className="text-sm font-black text-[#6f1d2f] mb-3">
                      Select all correct answers
                    </p>

                    <div className="grid md:grid-cols-2 gap-3">
                      {question.options.map((option, optionIndex) => (
                        <label
                          key={optionIndex}
                          className="flex items-center gap-3 rounded-2xl bg-white/80 p-4 font-bold"
                        >
                          <input
                            type="checkbox"
                            checked={question.correctAnswers.includes(option)}
                            onChange={() =>
                              toggleCorrectAnswer(questionIndex, option)
                            }
                            disabled={saving || !option.trim()}
                            className="h-5 w-5 accent-[#6f1d2f]"
                          />

                          <span>{option || `Option ${optionIndex + 1}`}</span>
                        </label>
                      ))}
                    </div>
                  </div>
                )}

                {question.questionType === "short" && (
                  <div className="mt-5 rounded-2xl bg-[#f5e7ea] p-5">
                    <p className="text-sm font-black text-[#6f1d2f] mb-3">
                      Expected short answer
                    </p>

                    <input
                      className="w-full border border-[#6f1d2f]/20 bg-white p-4 rounded-2xl outline-none focus:ring-4 focus:ring-[#6f1d2f]/15"
                      placeholder="Enter expected correct short answer"
                      value={question.correctAnswer}
                      onChange={(e) =>
                        updateQuestion(
                          questionIndex,
                          "correctAnswer",
                          e.target.value
                        )
                      }
                      disabled={saving}
                      required
                    />
                  </div>
                )}

                {question.questionType === "long" && (
                  <div className="mt-5 rounded-2xl bg-[#fff3cf] border border-[#c79a3b]/30 p-5">
                    <p className="font-black text-[#9a6a00] mb-2">
                      Manual Review
                    </p>

                    <p className="text-[#5c4b51] leading-7">
                      Long paragraph answers will be saved for teacher review.
                      You can award marks and write feedback after submission.
                    </p>
                  </div>
                )}
              </section>
            ))}

            <div className="sticky bottom-6 z-30">
              <div className="card-premium rounded-[2rem] p-4 flex flex-col md:flex-row md:items-center md:justify-between gap-4">
                <div>
                  <p className="text-sm text-[#6f1d2f] font-black">
                    {questions.length} question
                    {questions.length === 1 ? "" : "s"} • {totalMarks} marks
                  </p>

                  <p className="text-[#5c4b51]">
                    Add more questions or update this quiz.
                  </p>
                </div>

                <div className="flex flex-wrap gap-3">
                  <button
                    type="button"
                    onClick={addQuestion}
                    disabled={saving}
                    className="btn-cream px-6 py-4 rounded-2xl font-black disabled:opacity-60 disabled:cursor-not-allowed"
                  >
                    Add Question
                  </button>

                  <button
                    type="submit"
                    disabled={saving}
                    className="btn-burgundy px-6 py-4 rounded-2xl font-black disabled:opacity-60 disabled:cursor-not-allowed"
                  >
                    {saving ? "Updating..." : "Update Quiz"}
                  </button>
                </div>
              </div>
            </div>
          </form>
        </section>
      </main>
    </ProtectedRoute>
  );
}