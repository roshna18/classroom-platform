"use client";

import { useEffect, useMemo, useState } from "react";

type AttendanceStatus = "present" | "absent";

type ClassroomStudent = {
  studentId?: string;
  studentName?: string;
  studentEmail?: string;
  joinedAt?: string;
};

type AttendanceStudent = {
  studentId?: string;
  studentName?: string;
  studentEmail?: string;
  status: AttendanceStatus;
};

type AttendanceRecord = {
  _id?: string;
  classroomId?: string;
  classroomName?: string;
  teacherId?: string;
  date: string;
  students: AttendanceStudent[];
  createdAt?: string;
  updatedAt?: string;
};

type AttendanceApiResponse = {
  classroomId: string;
  classroomName: string;
  records: AttendanceRecord[];
};

type ClassroomAttendanceProps = {
  classroomId: string;
  classroomName: string;
  students: ClassroomStudent[];
};

function getTodayDate() {
  return new Date().toISOString().slice(0, 10);
}

export default function ClassroomAttendance({
  classroomId,
  classroomName,
  students,
}: ClassroomAttendanceProps) {
  const [selectedDate, setSelectedDate] = useState(getTodayDate());
  const [attendance, setAttendance] = useState<Record<string, AttendanceStatus>>(
    {}
  );
  const [records, setRecords] = useState<AttendanceRecord[]>([]);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);

  const currentRecord = useMemo(() => {
    return records.find((record) => record.date === selectedDate) || null;
  }, [records, selectedDate]);

  useEffect(() => {
    let cancelled = false;

    async function fetchAttendance() {
      try {
        setLoading(true);

        const res = await fetch(`/api/classrooms/${classroomId}/attendance`, {
          cache: "no-store",
        });

        const data: AttendanceApiResponse | { message?: string } =
          await res.json();

        if (cancelled) {
          return;
        }

        if (!res.ok) {
          console.log("ATTENDANCE FETCH ERROR:", data);
          setRecords([]);
          return;
        }

        const attendanceData = data as AttendanceApiResponse;
        setRecords(attendanceData.records || []);
      } catch (error) {
        console.log("ATTENDANCE FETCH FAILED:", error);

        if (!cancelled) {
          setRecords([]);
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

  useEffect(() => {
    const initialAttendance: Record<string, AttendanceStatus> = {};

    students.forEach((student) => {
      if (student.studentId) {
        initialAttendance[student.studentId] = "absent";
      }
    });

    if (currentRecord) {
      currentRecord.students.forEach((student) => {
        if (student.studentId) {
          initialAttendance[student.studentId] = student.status;
        }
      });
    }

    setAttendance(initialAttendance);
  }, [students, currentRecord]);

  function markStudent(studentId: string, status: AttendanceStatus) {
    setAttendance((previous) => {
      return {
        ...previous,
        [studentId]: status,
      };
    });
  }

  function markAll(status: AttendanceStatus) {
    const updatedAttendance: Record<string, AttendanceStatus> = {};

    students.forEach((student) => {
      if (student.studentId) {
        updatedAttendance[student.studentId] = status;
      }
    });

    setAttendance(updatedAttendance);
  }

  async function saveAttendance() {
    if (!students.length) {
      alert("No students found in this classroom.");
      return;
    }

    try {
      setSaving(true);

      const payload = {
        date: selectedDate,
        students: students.map((student) => {
          return {
            studentId: student.studentId,
            studentName: student.studentName || "",
            studentEmail: student.studentEmail || "",
            status: student.studentId
              ? attendance[student.studentId] || "absent"
              : "absent",
          };
        }),
      };

      const res = await fetch(`/api/classrooms/${classroomId}/attendance`, {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify(payload),
      });

      const data = await res.json();

      if (!res.ok) {
        alert(data.message || "Failed to save attendance.");
        return;
      }

      const savedRecord = data.attendance as AttendanceRecord;

      setRecords((previous) => {
        const exists = previous.some((record) => {
          return record.date === savedRecord.date;
        });

        if (exists) {
          return previous.map((record) => {
            return record.date === savedRecord.date ? savedRecord : record;
          });
        }

        return [savedRecord, ...previous];
      });

      alert("Attendance saved successfully.");
    } catch (error) {
      console.log("ATTENDANCE SAVE FAILED:", error);
      alert("Something went wrong while saving attendance.");
    } finally {
      setSaving(false);
    }
  }

  const presentCount = students.filter((student) => {
    return student.studentId && attendance[student.studentId] === "present";
  }).length;

  const absentCount = students.filter((student) => {
    return student.studentId && attendance[student.studentId] === "absent";
  }).length;

  return (
    <section className="card-premium rounded-[2rem] p-8">
      <div className="flex flex-col lg:flex-row lg:items-start lg:justify-between gap-6 mb-6">
        <div>
          <p className="text-[#6f1d2f] uppercase tracking-[0.22em] text-sm font-black mb-3">
            Attendance
          </p>

          <h2 className="text-4xl font-black mb-3">
            Mark classroom attendance
          </h2>

          <p className="text-[#5c4b51] leading-7 max-w-2xl">
            Mark students present or absent for {classroomName}. Attendance is
            saved date-wise, so you can update the same day anytime.
          </p>
        </div>

        <div className="rounded-3xl bg-[#fffaf3] border border-[#6f1d2f]/10 p-5 min-w-[260px]">
          <label
            htmlFor="attendance-date"
            className="block text-sm font-black text-[#6f1d2f] mb-2"
          >
            Attendance Date
          </label>

          <input
            id="attendance-date"
            type="date"
            value={selectedDate}
            onChange={(event) => setSelectedDate(event.target.value)}
            className="w-full rounded-2xl border border-[#6f1d2f]/20 bg-white px-4 py-3 outline-none focus:border-[#6f1d2f]"
          />

          <div className="grid grid-cols-2 gap-3 mt-4">
            <div className="rounded-2xl bg-white border border-[#6f1d2f]/10 p-3">
              <p className="text-xs uppercase tracking-[0.18em] text-[#6f1d2f] font-black">
                Present
              </p>
              <p className="text-3xl font-black">{presentCount}</p>
            </div>

            <div className="rounded-2xl bg-white border border-[#6f1d2f]/10 p-3">
              <p className="text-xs uppercase tracking-[0.18em] text-[#6f1d2f] font-black">
                Absent
              </p>
              <p className="text-3xl font-black">{absentCount}</p>
            </div>
          </div>
        </div>
      </div>

      {loading ? (
        <div className="rounded-3xl bg-[#fffaf3] border border-[#6f1d2f]/10 p-5">
          <p className="text-[#6f1d2f] font-black">
            Loading attendance...
          </p>
        </div>
      ) : students.length === 0 ? (
        <div className="rounded-3xl bg-[#fffaf3] border border-[#6f1d2f]/10 p-5">
          <p className="text-[#5c4b51]">
            No students have joined this classroom yet.
          </p>
        </div>
      ) : (
        <>
          <div className="flex flex-wrap gap-3 mb-5">
            <button
              type="button"
              onClick={() => markAll("present")}
              className="btn-burgundy px-5 py-3 rounded-2xl font-black"
            >
              Mark All Present
            </button>

            <button
              type="button"
              onClick={() => markAll("absent")}
              className="btn-cream px-5 py-3 rounded-2xl font-black"
            >
              Mark All Absent
            </button>

            <button
              type="button"
              onClick={() => void saveAttendance()}
              disabled={saving}
              className="rounded-2xl bg-[#1f7a4d] text-white px-5 py-3 font-black disabled:opacity-60"
            >
              {saving ? "Saving..." : "Save Attendance"}
            </button>
          </div>

          <div className="space-y-3">
            {students.map((student) => {
              const studentId = student.studentId || "";
              const status = studentId
                ? attendance[studentId] || "absent"
                : "absent";

              return (
                <div
                  key={studentId || student.studentEmail}
                  className="rounded-3xl bg-[#fffaf3] border border-[#6f1d2f]/10 p-5 flex flex-col md:flex-row md:items-center md:justify-between gap-4"
                >
                  <div>
                    <p className="text-xl font-black">
                      {student.studentName || "Student"}
                    </p>

                    <p className="text-sm text-[#5c4b51]">
                      {student.studentEmail || "No email"}
                    </p>
                  </div>

                  <div className="flex gap-3">
                    <button
                      type="button"
                      onClick={() => markStudent(studentId, "present")}
                      className={`px-5 py-3 rounded-2xl font-black border transition ${
                        status === "present"
                          ? "bg-[#1f7a4d] text-white border-[#1f7a4d]"
                          : "bg-white text-[#1f7a4d] border-[#1f7a4d]/30"
                      }`}
                    >
                      Present
                    </button>

                    <button
                      type="button"
                      onClick={() => markStudent(studentId, "absent")}
                      className={`px-5 py-3 rounded-2xl font-black border transition ${
                        status === "absent"
                          ? "bg-[#6f1d2f] text-white border-[#6f1d2f]"
                          : "bg-white text-[#6f1d2f] border-[#6f1d2f]/30"
                      }`}
                    >
                      Absent
                    </button>
                  </div>
                </div>
              );
            })}
          </div>
        </>
      )}
    </section>
  );
}