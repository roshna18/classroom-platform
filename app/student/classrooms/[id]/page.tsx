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
import StudentAttendanceSummary from "@/components/StudentAttendanceSummary";

type Student = {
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
  classroomCode: string;
  teacherName?: string;
  students?: Student[];
};

export default function StudentClassroomDetailsPage() {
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

  if (loading) {
    return (
      <ProtectedRoute allowedRoles={["student"]}>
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
      <ProtectedRoute allowedRoles={["student"]}>
        <main className="min-h-screen soft-grid px-6 py-10">
          <section className="max-w-6xl mx-auto">
            <div className="card-premium rounded-[2rem] p-8">
              <h1 className="text-3xl font-black mb-3">
                Classroom not found
              </h1>

              <p className="text-[#5c4b51] mb-6">
                This classroom may not exist, or you may not have access.
              </p>

              <Link
                href="/student/classrooms"
                className="btn-burgundy px-6 py-3 rounded-2xl font-black"
              >
                Back to My Classrooms
              </Link>
            </div>
          </section>
        </main>
      </ProtectedRoute>
    );
  }

  const studentCount = classroom.students?.length || 0;

  return (
    <ProtectedRoute allowedRoles={["student"]}>
      <main className="min-h-screen soft-grid px-6 py-10">
        <section className="max-w-6xl mx-auto">
          <div className="quote-card rounded-[2rem] p-8 md:p-10 shadow-2xl mb-8">
            <div className="flex flex-col lg:flex-row lg:items-end lg:justify-between gap-8">
              <div>
                <p className="text-[#f6d98b] uppercase tracking-[0.25em] text-sm font-black mb-4">
                  Active Classroom
                </p>

                <h1 className="text-5xl md:text-6xl font-black leading-tight mb-4">
                  {classroom.name}
                </h1>

                <p className="text-white/80 text-lg max-w-2xl leading-8">
                  {classroom.description ||
                    "View classroom updates, classmates, teacher details, and classroom discussions."}
                </p>
              </div>

              <div className="bg-white/15 border border-white/20 rounded-3xl p-6 min-w-[260px]">
                <p className="text-sm uppercase tracking-[0.22em] text-[#f6d98b] font-black mb-3">
                  Classroom Code
                </p>

                <p className="text-4xl font-black tracking-widest">
                  {classroom.classroomCode}
                </p>

                <p className="text-white/70 mt-2">
                  Teacher: {classroom.teacherName || "Teacher"}
                </p>
              </div>
            </div>
          </div>

          <div className="grid md:grid-cols-3 gap-6 mb-8">
            <div className="card-premium p-6 rounded-3xl">
              <p className="text-[#6f1d2f] font-black mb-2">Subject</p>

              <h2 className="text-3xl font-black">
                {classroom.subject || "General"}
              </h2>
            </div>

            <div className="card-premium p-6 rounded-3xl">
              <p className="text-[#6f1d2f] font-black mb-2">Teacher</p>

              <h2 className="text-3xl font-black">
                {classroom.teacherName || "Teacher"}
              </h2>
            </div>

            <div className="card-premium p-6 rounded-3xl">
              <p className="text-[#6f1d2f] font-black mb-2">Students</p>

              <h2 className="text-3xl font-black">{studentCount}</h2>
            </div>
          </div>

          <div className="mb-8">
            <ClassroomAnnouncements
              classroomId={classroom._id}
              role="student"
            />
          </div>

          <div className="mb-8">
            <ClassroomQuizzes
              classroomId={classroom._id}
              classroomName={classroom.name}
              role="student"
            />
          </div>
          <div className="mb-8">
            <ClassroomMaterials classroomId={classroom._id} role="student" />
          </div>
          <div className="mb-8">
          <ClassroomAIHelper
              classroomName={classroom.name}
              subject={classroom.subject}
              role="student"
            />
          </div>
          <div className="mb-8">
            <ClassroomResults classroomId={classroom._id} role="student" />
          </div>
          <div className="mb-8">
          <StudentAttendanceSummary classroomId={classroom._id} />
        </div>
            <div className="grid lg:grid-cols-2 gap-6 mb-8">
            <section className="card-premium rounded-[2rem] p-8">
              <h2 className="text-4xl font-black mb-4">Classroom Space</h2>

              <p className="text-[#5c4b51] leading-8 mb-6">
                This is your course classroom. You can ask doubts, discuss with
                classmates, use AI study help, and view shared learning
                materials from one place.
              </p>

              <div className="flex flex-wrap gap-3">
                <Link
                  href="/student/ai"
                  className="btn-burgundy px-5 py-3 rounded-2xl font-black"
                >
                  Ask AI Doubt
                </Link>

                <Link
                  href="/student/flashcards"
                  className="btn-cream px-5 py-3 rounded-2xl font-black"
                >
                  Make Flashcards
                </Link>
              </div>
            </section>

            <section className="card-premium rounded-[2rem] p-8">
              <h2 className="text-4xl font-black mb-4">Classmates</h2>

              {!classroom.students || classroom.students.length === 0 ? (
                <p className="text-[#5c4b51]">
                  No students have joined yet.
                </p>
              ) : (
                <div className="space-y-3 max-h-[320px] overflow-y-auto pr-2">
                  {classroom.students.map((student) => (
                    <div
                      key={student.studentId}
                      className="rounded-2xl bg-[#fffaf3] border border-[#6f1d2f]/10 p-4"
                    >
                      <p className="font-black">
                        {student.studentName || "Student"}
                      </p>

                      <p className="text-sm text-[#5c4b51]">
                        {student.studentEmail || "No email"}
                      </p>
                    </div>
                  ))}
                </div>
              )}
            </section>
          </div>

          <ClassroomChat classroomId={classroom._id} />
        </section>
      </main>
    </ProtectedRoute>
  );
}