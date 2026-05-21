"use client";

import Link from "next/link";
import { useCallback, useEffect, useState } from "react";
import ProtectedRoute from "@/components/ProtectedRoute";

type ClassroomStudent = {
  studentId: string;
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
  classCode?: string;
  code?: string;
  teacherId?: string;
  teacherName?: string;
  students?: ClassroomStudent[];
  createdAt?: string;
};

export default function TeacherClassroomsPage() {
  const [classrooms, setClassrooms] = useState<Classroom[]>([]);
  const [name, setName] = useState("");
  const [subject, setSubject] = useState("");
  const [description, setDescription] = useState("");
  const [loadingClassrooms, setLoadingClassrooms] = useState(true);
  const [creating, setCreating] = useState(false);

  function getClassroomCode(classroom: Classroom) {
    return classroom.classroomCode || classroom.classCode || classroom.code || "";
  }

  const fetchClassrooms = useCallback(async () => {
    setLoadingClassrooms(true);

    try {
      const res = await fetch("/api/classrooms", {
        cache: "no-store",
      });

      const data = await res.json();

      if (res.ok && Array.isArray(data)) {
        setClassrooms(data);
      } else {
        setClassrooms([]);
      }
    } catch {
      setClassrooms([]);
    } finally {
      setLoadingClassrooms(false);
    }
  }, []);

  useEffect(() => {
    void fetchClassrooms();
  }, [fetchClassrooms]);

  async function handleCreateClassroom(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();

    if (!name.trim()) {
      alert("Please enter classroom name.");
      return;
    }

    setCreating(true);

    try {
      const res = await fetch("/api/classrooms", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({
          name: name.trim(),
          subject: subject.trim(),
          description: description.trim(),
        }),
      });

      const data = await res.json();

      if (!res.ok) {
        alert(data.message || "Failed to create classroom");
        return;
      }

      const createdCode =
        data.classroom?.classroomCode ||
        data.classroom?.classCode ||
        data.classroom?.code ||
        "";

      setName("");
      setSubject("");
      setDescription("");

      await fetchClassrooms();

      alert(
        createdCode
          ? `Classroom created. Code: ${createdCode}`
          : "Classroom created successfully."
      );
    } catch {
      alert("Something went wrong while creating classroom.");
    } finally {
      setCreating(false);
    }
  }

  async function copyClassroomCode(classroom: Classroom) {
    const code = getClassroomCode(classroom);

    console.log("FULL CLASSROOM OBJECT:", classroom);
    console.log("CODE BEING COPIED:", code);

    if (!code || code === "undefined") {
      alert("No classroom code found. Open console and check FULL CLASSROOM OBJECT.");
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

  return (
    <ProtectedRoute allowedRoles={["teacher"]}>
      <main className="min-h-screen soft-grid px-6 py-10">
        <section className="max-w-7xl mx-auto">
          <div className="quote-card rounded-[2rem] p-8 md:p-10 shadow-2xl mb-8">
            <div className="flex flex-col lg:flex-row lg:items-end lg:justify-between gap-8">
              <div>
                <p className="text-[#f6d98b] uppercase tracking-[0.25em] text-sm font-black mb-4">
                  Classroom Hub
                </p>

                <h1 className="text-5xl md:text-6xl font-black leading-tight mb-4">
                  Create classrooms.
                  <span className="block">Bring students together.</span>
                </h1>

                <p className="text-white/80 text-lg max-w-2xl leading-8">
                  Generate classroom codes, invite students, and build a shared
                  learning space for discussions, quizzes, and support.
                </p>
              </div>

              <div className="bg-white/15 border border-white/20 rounded-3xl p-6 max-w-md">
                <p className="text-sm uppercase tracking-[0.22em] text-[#f6d98b] font-black mb-3">
                  Teacher Tip
                </p>

                <p className="text-2xl font-black leading-snug">
                  “A classroom code turns a quiz app into a learning community.”
                </p>
              </div>
            </div>
          </div>

          <section className="grid lg:grid-cols-[0.9fr_1.1fr] gap-8">
            <form
              onSubmit={handleCreateClassroom}
              className="card-premium rounded-[2rem] p-6 md:p-8 h-fit"
            >
              <h2 className="text-4xl font-black mb-3">Create Classroom</h2>

              <p className="text-[#5c4b51] leading-7 mb-6">
                Create a course/classroom and share the generated code with your
                students.
              </p>

              <div className="space-y-4">
                <input
                  className="w-full border border-[#6f1d2f]/20 bg-white/80 p-5 rounded-2xl outline-none focus:ring-4 focus:ring-[#6f1d2f]/15"
                  placeholder="Classroom name"
                  value={name}
                  onChange={(e) => setName(e.target.value)}
                  required
                />

                <input
                  className="w-full border border-[#6f1d2f]/20 bg-white/80 p-5 rounded-2xl outline-none focus:ring-4 focus:ring-[#6f1d2f]/15"
                  placeholder="Subject, example: Science"
                  value={subject}
                  onChange={(e) => setSubject(e.target.value)}
                />

                <textarea
                  className="w-full min-h-32 border border-[#6f1d2f]/20 bg-white/80 p-5 rounded-2xl outline-none focus:ring-4 focus:ring-[#6f1d2f]/15"
                  placeholder="Short classroom description"
                  value={description}
                  onChange={(e) => setDescription(e.target.value)}
                />

                <button
                  disabled={creating}
                  className="btn-burgundy w-full px-8 py-4 rounded-2xl font-black disabled:opacity-60"
                >
                  {creating ? "Creating..." : "Generate Classroom Code"}
                </button>
              </div>
            </form>

            <section className="card-premium rounded-[2rem] overflow-hidden">
              <div className="p-6 md:p-8 border-b border-[#6f1d2f]/10">
                <h2 className="text-4xl font-black">My Classrooms</h2>

                <p className="text-[#5c4b51] mt-2">
                  Share these codes with students so they can join your
                  classroom.
                </p>
              </div>

              {loadingClassrooms ? (
                <p className="p-8 text-[#5c4b51]">Loading classrooms...</p>
              ) : classrooms.length === 0 ? (
                <div className="p-8">
                  <div className="rounded-3xl bg-[#fffaf3] border border-[#6f1d2f]/10 p-8 text-center">
                    <h3 className="text-3xl font-black mb-3">
                      No classrooms yet
                    </h3>

                    <p className="text-[#5c4b51]">
                      Create your first classroom and invite students with a
                      code.
                    </p>
                  </div>
                </div>
              ) : (
                <div className="grid gap-4 p-6 md:p-8">
                  {classrooms.map((classroom) => {
                    const classroomCode = getClassroomCode(classroom);
                    const studentCount = classroom.students?.length || 0;

                    return (
                      <div
                        key={classroom._id}
                        className="rounded-3xl bg-[#fffaf3] border border-[#6f1d2f]/10 p-6"
                      >
                        <div className="flex flex-col md:flex-row md:items-start md:justify-between gap-4">
                          <div>
                            <h3 className="text-2xl font-black mb-1">
                              {classroom.name}
                            </h3>

                            <p className="text-[#6f1d2f] font-black mb-2">
                              {classroom.subject || "General"}
                            </p>

                            {classroom.description && (
                              <p className="text-[#5c4b51] leading-7">
                                {classroom.description}
                              </p>
                            )}

                            <p className="text-sm text-[#5c4b51] mt-3">
                              {studentCount} student
                              {studentCount === 1 ? "" : "s"} joined
                            </p>
                          </div>

                          <div className="text-left md:text-right">
                            <p className="text-xs uppercase tracking-[0.2em] text-[#6f1d2f] font-black mb-2">
                              Classroom Code
                            </p>

                            <button
                              type="button"
                              onClick={() => void copyClassroomCode(classroom)}
                              className="rounded-2xl bg-[#6f1d2f] px-5 py-3 text-white font-black tracking-[0.25em]"
                            >
                              {classroomCode || "NO CODE"}
                            </button>

                            <p className="text-xs text-[#5c4b51] mt-2">
                              Click code to copy
                            </p>
                          </div>
                        </div>

                        <div className="mt-5 flex flex-wrap gap-3">
                          <Link
                            href={`/teacher/classrooms/${classroom._id}`}
                            className="btn-cream px-5 py-3 rounded-2xl font-black"
                          >
                            Open Classroom
                          </Link>

                          <Link
                            href="/teacher/ai"
                            className="btn-burgundy px-5 py-3 rounded-2xl font-black"
                          >
                            Use AI Tools
                          </Link>
                        </div>
                      </div>
                    );
                  })}
                </div>
              )}
            </section>
          </section>
        </section>
      </main>
    </ProtectedRoute>
  );
}