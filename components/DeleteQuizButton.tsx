"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";

export default function DeleteQuizButton({ quizId }: { quizId: string }) {
  const router = useRouter();
  const [deleting, setDeleting] = useState(false);

  async function handleDelete() {
    const confirmDelete = window.confirm(
      "Are you sure you want to delete this quiz? This cannot be undone."
    );

    if (!confirmDelete) {
      return;
    }

    setDeleting(true);

    try {
      const res = await fetch(`/api/quizzes/${quizId}`, {
        method: "DELETE",
      });

      const data = await res.json();

      if (res.ok) {
        alert("Quiz deleted successfully");
        router.refresh();
      } else {
        alert(data.message || "Failed to delete quiz");
      }
    } catch {
      alert("Something went wrong while deleting quiz");
    } finally {
      setDeleting(false);
    }
  }

  return (
    <button
      type="button"
      onClick={handleDelete}
      disabled={deleting}
      className="rounded-2xl border border-red-200 bg-red-50 px-5 py-3 font-black text-red-700 hover:bg-red-100 transition disabled:opacity-60 disabled:cursor-not-allowed"
    >
      {deleting ? "Deleting..." : "Delete"}
    </button>
  );
}