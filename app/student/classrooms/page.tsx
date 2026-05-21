"use client";

import Link from "next/link";
import { useCallback, useEffect, useState } from "react";
import ProtectedRoute from "@/components/ProtectedRoute";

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
  teacherEmail?: string;
  students?: ClassroomStudent[];
  createdAt?: string;
};

function getDisplayName(classroom: Classroom) {
  if (
    classroom.name &&
    classroom.classroomCode &&
    classroom.name.toLowerCase() !==
      `classroom ${classroom.classroomCode}`.toLowerCase()
  ) {
    return classroom.name;
  }

  if (classroom.subject) {
    return classroom.subject;
  }

  return "Classroom";
}

function getDisplaySubject(classroom: Classroom) {
  return classroom.subject || "Course";
}

function getDisplayTeacher(classroom: Classroom) {
  return classroom.teacherName || "Teacher";
}

export default function StudentClassroomsPage() {
  const [classrooms, setClassrooms] = useState<Classroom[]>([]);
  const [activeClassroom, setActiveClassroom] = useState<Classroom | null>(null);
  const [classroomCode, setClassroomCode] = useState("");
  const [loading, setLoading] = useState(true);
  const [joining, setJoining] = useState(false);

  const fetchClassrooms = useCallback(async () => {
    try {
      const res = await fetch("/api/classrooms", {
        cache: "no-store",
      });

      const data = await res.json();

      if (res.ok && Array.isArray(data)) {
        setClassrooms(data);

        if (data.length > 0) {
          setActiveClassroom((current) => {
            if (!current) {
              return data[0];
            }

            const updatedCurrent = data.find(
              (classroom: Classroom) => classroom._id === current._id
            );

            return updatedCurrent || data[0];
          });
        } else {
          setActiveClassroom(null);
        }
      } else {
        setClassrooms([]);
        setActiveClassroom(null);
      }
    } catch {
      setClassrooms([]);
      setActiveClassroom(null);
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    void fetchClassrooms();
  }, [fetchClassrooms]);

  async function handleJoinClassroom(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();

    if (!classroomCode.trim()) {
      alert("Enter classroom code");
      return;
    }

    setJoining(true);

    try {
      const res = await fetch("/api/classrooms/join", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({
          classroomCode: classroomCode.trim().toUpperCase(),
        }),
      });

      const data = await res.json();

      if (!res.ok) {
        alert(data.message || "Failed to join classroom");
        return;
      }

      setClassroomCode("");

      await fetchClassrooms();

      if (data.classroom) {
        setActiveClassroom(data.classroom);
      }

      alert("Joined classroom successfully");
    } catch {
      alert("Something went wrong while joining classroom.");
    } finally {
      setJoining(false);
    }
  }

  return (
    <ProtectedRoute allowedRoles={["student"]}>
      <main className="min-h-screen soft-grid px-6 py-10">
        <section className="max-w-7xl mx-auto">
          <div className="quote-card rounded-[2rem] p-8 md:p-10 shadow-2xl mb-8">
            <div className="flex flex-col lg:flex-row lg:items-end lg:justify-between gap-8">
              <div>
                <p className="text-[#f6d98b] uppercase tracking-[0.25em] text-sm font-black mb-4">
                  Student Classrooms
                </p>

                <h1 className="text-5xl md:text-6xl font-black leading-tight mb-4">
                  My Classrooms
                </h1>

                <p className="text-white/80 text-lg max-w-2xl leading-8">
                  Join your teacher`s classroom, view course updates, chat with
                  classmates, and access classroom learning tools.
                </p>
              </div>

              <form
                onSubmit={handleJoinClassroom}
                className="bg-white/15 border border-white/20 rounded-3xl p-5 min-w-[300px]"
              >
                <p className="text-sm uppercase tracking-[0.22em] text-[#f6d98b] font-black mb-3">
                  Join Classroom
                </p>

                <div className="flex gap-3">
                  <input
                    value={classroomCode}
                    onChange={(e) =>
                      setClassroomCode(e.target.value.toUpperCase())
                    }
                    placeholder="CODE"
                    className="w-full rounded-2xl bg-white px-4 py-3 text-[#241316] font-black tracking-[0.2em] outline-none"
                  />

                  <button
                    disabled={joining}
                    className="rounded-2xl bg-[#f6d98b] px-5 py-3 text-[#4a0f1d] font-black disabled:opacity-60"
                  >
                    {joining ? "..." : "Join"}
                  </button>
                </div>
              </form>
            </div>
          </div>

          <div className="grid lg:grid-cols-[420px_1fr] gap-8">
            <section className="card-premium rounded-[2rem] p-6 md:p-8 h-fit">
              <div className="flex items-center justify-between gap-4 mb-6">
                <div>
                  <h2 className="text-4xl font-black">My Classrooms</h2>

                  <p className="text-[#5c4b51] mt-2">
                    {classrooms.length} joined classroom
                    {classrooms.length === 1 ? "" : "s"}
                  </p>
                </div>
              </div>

              {loading ? (
                <p className="text-[#5c4b51]">Loading classrooms...</p>
              ) : classrooms.length === 0 ? (
                <div className="rounded-3xl bg-[#fffaf3] border border-[#6f1d2f]/10 p-6 text-center">
                  <h3 className="text-2xl font-black mb-2">
                    No classrooms yet
                  </h3>

                  <p className="text-[#5c4b51] leading-7">
                    Enter the classroom code shared by your teacher to join your
                    first course.
                  </p>
                </div>
              ) : (
                <div className="space-y-4">
                  {classrooms.map((classroom) => {
                    const isActive = activeClassroom?._id === classroom._id;

                    return (
                      <button
                        key={classroom._id}
                        type="button"
                        onClick={() => setActiveClassroom(classroom)}
                        className={`w-full text-left rounded-3xl border p-5 transition ${
                          isActive
                            ? "bg-[#f5e7ea] border-[#6f1d2f]"
                            : "bg-white border-[#6f1d2f]/10 hover:bg-[#fffaf3]"
                        }`}
                      >
                        <div className="flex items-start justify-between gap-4">
                          <div>
                            <h3 className="text-2xl font-black">
                              {getDisplayName(classroom)}
                            </h3>

                            <p className="text-[#5c4b51] mt-2 text-lg">
                              {getDisplaySubject(classroom)} •{" "}
                              {getDisplayTeacher(classroom)}
                            </p>
                          </div>

                          <span className="rounded-full bg-[#6f1d2f] px-4 py-2 text-white text-sm font-black">
                            {classroom.classroomCode || "CODE"}
                          </span>
                        </div>
                      </button>
                    );
                  })}
                </div>
              )}
            </section>

            <section className="card-premium rounded-[2rem] overflow-hidden">
              {!activeClassroom ? (
                <div className="p-8 md:p-10">
                  <h2 className="text-4xl font-black mb-3">
                    Select a classroom
                  </h2>

                  <p className="text-[#5c4b51] leading-8">
                    Choose a joined classroom from the left side to view its
                    details.
                  </p>
                </div>
              ) : (
                <>
                  <div className="p-8 md:p-10 border-b border-[#6f1d2f]/10">
                    <div className="flex flex-col lg:flex-row lg:items-start lg:justify-between gap-6">
                      <div>
                        <p className="text-[#6f1d2f] uppercase tracking-[0.25em] text-sm font-black mb-4">
                          Active Classroom
                        </p>

                        <h2 className="text-5xl font-black mb-4">
                          {getDisplayName(activeClassroom)}
                        </h2>

                        <p className="text-[#5c4b51] text-xl leading-8">
                          {getDisplaySubject(activeClassroom)} with{" "}
                          {getDisplayTeacher(activeClassroom)}
                        </p>
                      </div>

                      <div className="rounded-full bg-[#f5e7ea] px-6 py-4 text-[#6f1d2f] font-black text-xl">
                        Code: {activeClassroom.classroomCode || "N/A"}
                      </div>
                    </div>
                  </div>

                  <div className="p-8 md:p-10">
                    <div className="grid md:grid-cols-3 gap-5 mb-8">
                      <div className="rounded-3xl bg-[#fffaf3] border border-[#6f1d2f]/10 p-5">
                        <p className="text-[#6f1d2f] font-black mb-2">
                          Course
                        </p>

                        <h3 className="text-2xl font-black">
                          {getDisplayName(activeClassroom)}
                        </h3>
                      </div>

                      <div className="rounded-3xl bg-[#fffaf3] border border-[#6f1d2f]/10 p-5">
                        <p className="text-[#6f1d2f] font-black mb-2">
                          Subject
                        </p>

                        <h3 className="text-2xl font-black">
                          {getDisplaySubject(activeClassroom)}
                        </h3>
                      </div>

                      <div className="rounded-3xl bg-[#fffaf3] border border-[#6f1d2f]/10 p-5">
                        <p className="text-[#6f1d2f] font-black mb-2">
                          Teacher
                        </p>

                        <h3 className="text-2xl font-black">
                          {getDisplayTeacher(activeClassroom)}
                        </h3>
                      </div>
                    </div>

                    {activeClassroom.description && (
                      <div className="rounded-3xl bg-white border border-[#6f1d2f]/10 p-6 mb-8">
                        <h3 className="text-2xl font-black mb-3">
                          Description
                        </h3>

                        <p className="text-[#5c4b51] leading-8">
                          {activeClassroom.description}
                        </p>
                      </div>
                    )}

                    <div className="flex flex-wrap gap-4">
                      <Link
                        href={`/student/classrooms/${activeClassroom._id}`}
                        className="btn-burgundy px-6 py-4 rounded-2xl font-black"
                      >
                        Open Classroom
                      </Link>

                      <Link
                        href="/student/ai"
                        className="btn-cream px-6 py-4 rounded-2xl font-black"
                      >
                        Ask AI Doubt
                      </Link>
                    </div>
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