"use client";

import { useEffect, useState } from "react";

type AttendanceRecord = {
  _id?: string;
  date: string;
  status: "present" | "absent";
};

type AttendanceResponse = {
  classroomId: string;
  classroomName: string;
  totalDays: number;
  presentCount: number;
  absentCount: number;
  percentage: number;
  records: AttendanceRecord[];
};

type StudentAttendanceSummaryProps = {
  classroomId: string;
};

export default function StudentAttendanceSummary({
  classroomId,
}: StudentAttendanceSummaryProps) {
  const [loading, setLoading] = useState(true);

  const [attendance, setAttendance] =
    useState<AttendanceResponse | null>(null);

  useEffect(() => {
    let cancelled = false;

    async function fetchAttendance() {
      try {
        const res = await fetch(
          `/api/classrooms/${classroomId}/attendance`,
          {
            cache: "no-store",
          }
        );

        const data = await res.json();

        if (cancelled) {
          return;
        }

        if (res.ok) {
          setAttendance(data);
        } else {
          console.log("STUDENT ATTENDANCE ERROR:", data);
          setAttendance(null);
        }
      } catch (error) {
        console.log("STUDENT ATTENDANCE FETCH FAILED:", error);

        if (!cancelled) {
          setAttendance(null);
        }
      } finally {
        if (!cancelled) {
          setLoading(false);
        }
      }
    }

    if (classroomId) {
      void fetchAttendance();
    }

    return () => {
      cancelled = true;
    };
  }, [classroomId]);

  if (loading) {
    return (
      <section className="card-premium rounded-[2rem] p-8">
        <p className="text-[#6f1d2f] font-black">
          Loading attendance...
        </p>
      </section>
    );
  }

  if (!attendance) {
    return (
      <section className="card-premium rounded-[2rem] p-8">
        <p className="text-[#5c4b51]">
          Attendance records are not available yet.
        </p>
      </section>
    );
  }

  return (
    <section className="card-premium rounded-[2rem] p-8">
      <div className="flex flex-col lg:flex-row lg:items-start lg:justify-between gap-6 mb-8">
        <div>
          <p className="text-[#6f1d2f] uppercase tracking-[0.22em] text-sm font-black mb-3">
            Attendance Summary
          </p>

          <h2 className="text-4xl font-black mb-3">
            Your classroom attendance
          </h2>

          <p className="text-[#5c4b51] leading-7 max-w-2xl">
            Track your classroom attendance percentage and daily attendance
            history.
          </p>
        </div>

        <div className="rounded-3xl bg-[#fffaf3] border border-[#6f1d2f]/10 p-6 min-w-[260px]">
          <p className="text-sm uppercase tracking-[0.22em] text-[#6f1d2f] font-black mb-3">
            Attendance Percentage
          </p>

          <h3 className="text-6xl font-black">
            {attendance.percentage}%
          </h3>
        </div>
      </div>

      <div className="grid md:grid-cols-3 gap-4 mb-8">
        <div className="rounded-3xl bg-[#fffaf3] border border-[#6f1d2f]/10 p-5">
          <p className="text-sm uppercase tracking-[0.18em] text-[#6f1d2f] font-black mb-2">
            Total Days
          </p>

          <h3 className="text-4xl font-black">
            {attendance.totalDays}
          </h3>
        </div>

        <div className="rounded-3xl bg-[#fffaf3] border border-[#1f7a4d]/10 p-5">
          <p className="text-sm uppercase tracking-[0.18em] text-[#1f7a4d] font-black mb-2">
            Present
          </p>

          <h3 className="text-4xl font-black">
            {attendance.presentCount}
          </h3>
        </div>

        <div className="rounded-3xl bg-[#fffaf3] border border-[#6f1d2f]/10 p-5">
          <p className="text-sm uppercase tracking-[0.18em] text-[#6f1d2f] font-black mb-2">
            Absent
          </p>

          <h3 className="text-4xl font-black">
            {attendance.absentCount}
          </h3>
        </div>
      </div>

      {attendance.records.length === 0 ? (
        <div className="rounded-3xl bg-[#fffaf3] border border-[#6f1d2f]/10 p-5">
          <p className="text-[#5c4b51]">
            No attendance has been marked yet.
          </p>
        </div>
      ) : (
        <div className="space-y-3 max-h-[420px] overflow-y-auto pr-2">
          {attendance.records.map((record) => {
            const isPresent = record.status === "present";

            return (
              <div
                key={record._id || record.date}
                className="rounded-3xl bg-[#fffaf3] border border-[#6f1d2f]/10 p-5 flex items-center justify-between gap-4"
              >
                <div>
                  <p className="font-black text-xl">
                    {new Date(record.date).toLocaleDateString()}
                  </p>

                  <p className="text-sm text-[#5c4b51]">
                    Attendance record
                  </p>
                </div>

                <div
                  className={`px-5 py-3 rounded-2xl font-black ${
                    isPresent
                      ? "bg-[#1f7a4d] text-white"
                      : "bg-[#6f1d2f] text-white"
                  }`}
                >
                  {isPresent ? "Present" : "Absent"}
                </div>
              </div>
            );
          })}
        </div>
      )}
    </section>
  );
}