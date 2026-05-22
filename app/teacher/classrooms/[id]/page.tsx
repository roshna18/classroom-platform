"use client";

import Link from "next/link";
import { useEffect, useState } from "react";
import { useParams } from "next/navigation";
import ProtectedRoute from "@/components/ProtectedRoute";
import ClassroomChat from "@/components/ClassroomChat";
import ClassroomAnnouncements from "@/components/ClassroomAnnouncements";
import ClassroomQuizzes from "@/components/ClassroomQuizzes";
import ClassroomResults from "@/components/ClassroomResults";
import ClassroomMaterials from "@/components/ClassroomMaterials";
import ClassroomAIHelper from "@/components/ClassroomAIHelper";
import ClassroomAttendance from "@/components/ClassroomAttendance";

type ClassroomStudent = {
  studentId?: string;
  studentName?: string;
  studentEmail?: string;
  joinedAt?: string;
};

type Classroom = {
  _id: string;
  name: string;
  subject?: string;
  description?: string;
  classroomCode?: string;
  teacherId?: string;
  teacherName?: string;
  students?: ClassroomStudent[];
  createdAt?: string;
};

export default function TeacherClassroomDetailsPage() {
  const params = useParams();
  const id = params.id as string;

  const [classroom, setClassroom] = useState<Classroom | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    let cancelled = false;

    async function fetchClassroom() {
      try {
        const res = await fetch(`/api/classrooms/${id}`, {
          cache: "no-store",
        });

        const data = await res.json();

        if (cancelled) {
          return;
        }

        if (res.ok) {
          setClassroom(data);
        } else {
          console.log("CLASSROOM FETCH ERROR:", data);
          setClassroom(null);
        }
      } catch (error) {
        console.log("CLASSROOM FETCH FAILED:", error);

        if (!cancelled) {
          setClassroom(null);
        }
      } finally {
        if (!cancelled) {
          setLoading(false);
        }
      }
    }

    if (id) {
      void fetchClassroom();
    }

    return () => {
      cancelled = true;
    };
  }, [id]);

  async function copyCode(code?: string) {
    if (!code) {
      alert("No classroom code found.");
      return;
    }

    try {
      if (navigator.clipboard && window.isSecureContext) {
        await navigator.clipboard.writeText(code);
      } else {
        const textArea = document.createElement("textarea");
        textArea.value = code;
        textArea.style.position = "fixed";
        textArea.style.left = "-999999px";
        textArea.style.top = "-999999px";
        document.body.appendChild(textArea);
        textArea.focus();
        textArea.select();
        document.execCommand("copy");
        textArea.remove();
      }

      alert(`Copied classroom code: ${code}`);
    } catch {
      alert(`Copy failed. Your classroom code is: ${code}`);
    }
  }

  if (loading) {
    return (
      <ProtectedRoute allowedRoles={["teacher"]}>
        <main className="min-h-screen soft-grid px-6 py-10">
          <section className="max-w-6xl mx-auto">
            <div className="card-premium rounded-[2rem] p-8">
              <p className="text-[#6f1d2f] font-black">
                Loading classroom...
              </p>
            </div>
          </section>
        </main>
      </ProtectedRoute>
    );
  }

  if (!classroom) {
    return (
      <ProtectedRoute allowedRoles={["teacher"]}>
        <main className="min-h-screen soft-grid px-6 py-10">
          <section className="max-w-6xl mx-auto">
            <div className="card-premium rounded-[2rem] p-8 text-center">
              <h1 className="text-4xl font-black mb-3">
                Classroom not found
              </h1>

              <p className="text-[#5c4b51] mb-6">
                This classroom may have been deleted or you may not have access.
              </p>

              <Link
                href="/teacher/classrooms"
                className="btn-burgundy px-6 py-4 rounded-2xl font-black inline-block"
              >
                Back to Classrooms
              </Link>
            </div>
          </section>
        </main>
      </ProtectedRoute>
    );
  }

  const classroomCode = classroom.classroomCode || "";
  const studentCount = classroom.students?.length || 0;

  const createQuizHref = `/create?classroomId=${encodeURIComponent(
    classroom._id
  )}&classroomName=${encodeURIComponent(classroom.name)}`;

  return (
    <ProtectedRoute allowedRoles={["teacher"]}>
      <main className="min-h-screen soft-grid px-6 py-10">
        <section className="max-w-7xl mx-auto">
          <div className="quote-card rounded-[2rem] p-8 md:p-10 shadow-2xl mb-8">
            <div className="flex flex-col lg:flex-row lg:items-end lg:justify-between gap-8">
              <div>
                <p className="text-[#f6d98b] uppercase tracking-[0.25em] text-sm font-black mb-4">
                  Classroom Details
                </p>

                <h1 className="text-5xl md:text-6xl font-black leading-tight mb-4">
                  {classroom.name}
                </h1>

                <p className="text-white/80 text-lg max-w-2xl leading-8">
                  {classroom.description ||
                    "Manage your classroom, share the join code, and guide students from one place."}
                </p>
              </div>

              <div className="bg-white/15 border border-white/20 rounded-3xl p-6 min-w-[260px]">
                <p className="text-sm uppercase tracking-[0.22em] text-[#f6d98b] font-black mb-3">
                  Classroom Code
                </p>

                <button
                  type="button"
                  onClick={() => void copyCode(classroomCode)}
                  className="rounded-2xl bg-white px-5 py-3 text-[#6f1d2f] font-black tracking-[0.25em]"
                >
                  {classroomCode || "NO CODE"}
                </button>

                <p className="text-white/70 mt-3">
                  Click the code to copy it.
                </p>
              </div>
            </div>
          </div>

          <section className="grid md:grid-cols-3 gap-6 mb-8">
            <div className="card-premium p-6 rounded-3xl">
              <p className="text-[#6f1d2f] font-black mb-2">Subject</p>

              <h2 className="text-4xl font-black">
                {classroom.subject || "General"}
              </h2>
            </div>

            <div className="card-premium p-6 rounded-3xl">
              <p className="text-[#6f1d2f] font-black mb-2">Students</p>

              <h2 className="text-5xl font-black">{studentCount}</h2>
            </div>

            <div className="card-premium p-6 rounded-3xl">
              <p className="text-[#6f1d2f] font-black mb-2">Class Code</p>

              <h2 className="text-4xl font-black tracking-[0.2em]">
                {classroomCode || "NO CODE"}
              </h2>
            </div>
          </section>

          <section className="grid md:grid-cols-3 gap-6 mb-8">
            <Link
              href={createQuizHref}
              className="card-premium p-8 rounded-[2rem] hover:-translate-y-1 transition"
            >
              <div className="h-12 w-12 rounded-2xl bg-[#6f1d2f] text-white grid place-items-center font-black mb-5">
                +
              </div>

              <h2 className="text-3xl font-black mb-3">Create Quiz</h2>

              <p className="text-[#5c4b51] leading-7">
                Create a quiz for this classroom and share the quiz code with
                students.
              </p>
            </Link>

            <Link
              href="/teacher/ai"
              className="card-premium p-8 rounded-[2rem] hover:-translate-y-1 transition"
            >
              <div className="h-12 w-12 rounded-2xl bg-[#6f1d2f] text-white grid place-items-center font-black mb-5">
                AI
              </div>

              <h2 className="text-3xl font-black mb-3">AI Tools</h2>

              <p className="text-[#5c4b51] leading-7">
                Generate questions, lesson summaries, flashcards, and revision
                material.
              </p>
            </Link>

            <Link
              href="/teacher/grade"
              className="card-premium p-8 rounded-[2rem] hover:-translate-y-1 transition"
            >
              <div className="h-12 w-12 rounded-2xl bg-[#6f1d2f] text-white grid place-items-center font-black mb-5">
                ✓
              </div>

              <h2 className="text-3xl font-black mb-3">Grade Work</h2>

              <p className="text-[#5c4b51] leading-7">
                Review pending submissions, award marks, and give useful
                feedback.
              </p>
            </Link>
          </section>

          <div className="mb-8">
            <ClassroomAttendance
              classroomId={classroom._id}
              classroomName={classroom.name}
              students={classroom.students || []}
            />
          </div>

          <div className="mb-8">
            <ClassroomAnnouncements
              classroomId={classroom._id}
              role="teacher"
            />
          </div>

          <div className="mb-8">
            <ClassroomQuizzes
              classroomId={classroom._id}
              classroomName={classroom.name}
              role="teacher"
            />
          </div>

          <div className="mb-8">
            <ClassroomMaterials classroomId={classroom._id} role="teacher" />
          </div>

          <div className="mb-8">
            <ClassroomAIHelper
              classroomName={classroom.name}
              subject={classroom.subject}
              role="teacher"
            />
          </div>

          <div className="mb-8">
            <ClassroomResults classroomId={classroom._id} role="teacher" />
          </div>

          <ClassroomChat classroomId={classroom._id} />
        </section>
      </main>
    </ProtectedRoute>
  );
}