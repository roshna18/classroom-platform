import { connectDB } from "@/lib/db";
import Attendance from "@/models/Attendance";
import Classroom from "@/models/Classroom";
import { NextResponse } from "next/server";
import jwt from "jsonwebtoken";
import { cookies } from "next/headers";
import mongoose from "mongoose";

type UserRole = "teacher" | "student";

type TokenPayload = {
  userId?: string;
  id?: string;
  _id?: string;
  name?: string;
  email?: string;
  role: UserRole;
};

type ClassroomStudent = {
  studentId?: string;
  studentName?: string;
  studentEmail?: string;
  joinedAt?: Date;
};

type ClassroomData = {
  _id: unknown;
  name?: string;
  teacherId?: string;
  teacherName?: string;
  teacherEmail?: string;
  students?: ClassroomStudent[];
};

type AttendanceStudentInput = {
  studentId?: string;
  studentName?: string;
  studentEmail?: string;
  status?: "present" | "absent";
};

type AttendanceRequestBody = {
  date?: string;
  students?: AttendanceStudentInput[];
};

type RouteContext = {
  params: Promise<{
    id: string;
  }>;
};

function getUserId(user: TokenPayload) {
  return user.userId || user.id || user._id || "";
}

async function getCurrentUser() {
  const cookieStore = await cookies();
  const token = cookieStore.get("token")?.value;

  if (!token) {
    return null;
  }

  try {
    return jwt.verify(
      token,
      process.env.JWT_SECRET as string
    ) as TokenPayload;
  } catch {
    return null;
  }
}

function getTodayDate() {
  return new Date().toISOString().slice(0, 10);
}

async function getClassroomByIdOrCode(id: string) {
  if (mongoose.Types.ObjectId.isValid(id)) {
    const classroom = await Classroom.findById(id).lean<ClassroomData>();

    if (classroom) {
      return classroom;
    }
  }

  return Classroom.findOne({
    classroomCode: id.toUpperCase(),
  }).lean<ClassroomData>();
}

function isTeacherOfClassroom(
  user: TokenPayload,
  userId: string,
  classroom: ClassroomData
) {
  if (user.role !== "teacher") {
    return false;
  }

  return (
    classroom.teacherId === userId ||
    (!!user.email &&
      !!classroom.teacherEmail &&
      classroom.teacherEmail === user.email) ||
    (!!user.name &&
      !!classroom.teacherName &&
      classroom.teacherName === user.name)
  );
}

function isStudentOfClassroom(
  user: TokenPayload,
  userId: string,
  classroom: ClassroomData
) {
  if (user.role !== "student") {
    return false;
  }

  return (classroom.students || []).some((student) => {
    return student.studentId === userId;
  });
}

export async function GET(_req: Request, context: RouteContext) {
  try {
    await connectDB();

    const user = await getCurrentUser();

    if (!user) {
      return NextResponse.json(
        { message: "Unauthorized" },
        { status: 401 }
      );
    }

    const { id } = await context.params;
    const userId = getUserId(user);

    if (!id || !userId) {
      return NextResponse.json(
        { message: "Invalid request" },
        { status: 400 }
      );
    }

    const classroom = await getClassroomByIdOrCode(id);

    if (!classroom) {
      return NextResponse.json(
        { message: "Classroom not found" },
        { status: 404 }
      );
    }

    const classroomId = String(classroom._id);

    const isTeacher = isTeacherOfClassroom(user, userId, classroom);
    const isStudent = isStudentOfClassroom(user, userId, classroom);

    if (!isTeacher && !isStudent) {
      return NextResponse.json(
        { message: "You do not have access to this attendance" },
        { status: 403 }
      );
    }

    const records = await Attendance.find({
      classroomId,
    })
      .sort({ date: -1 })
      .lean();

    if (user.role === "teacher") {
      return NextResponse.json({
        classroomId,
        classroomName: classroom.name || "",
        records,
      });
    }

    const studentRecords = records.map((record) => {
      const studentAttendance = record.students.find(
        (student: AttendanceStudentInput) => student.studentId === userId
      );

      return {
        _id: String(record._id),
        date: record.date,
        status: studentAttendance?.status || "absent",
      };
    });

    const presentCount = studentRecords.filter((record) => {
      return record.status === "present";
    }).length;

    const absentCount = studentRecords.filter((record) => {
      return record.status === "absent";
    }).length;

    const totalDays = studentRecords.length;

    const percentage =
      totalDays === 0 ? 0 : Math.round((presentCount / totalDays) * 100);

    return NextResponse.json({
      classroomId,
      classroomName: classroom.name || "",
      totalDays,
      presentCount,
      absentCount,
      percentage,
      records: studentRecords,
    });
  } catch (error) {
    console.log("ATTENDANCE GET ERROR:", error);

    return NextResponse.json(
      { message: "Failed to fetch attendance" },
      { status: 500 }
    );
  }
}

export async function POST(req: Request, context: RouteContext) {
  try {
    await connectDB();

    const user = await getCurrentUser();

    if (!user) {
      return NextResponse.json(
        { message: "Unauthorized" },
        { status: 401 }
      );
    }

    const { id } = await context.params;
    const userId = getUserId(user);

    if (!id || !userId) {
      return NextResponse.json(
        { message: "Invalid request" },
        { status: 400 }
      );
    }

    const classroom = await getClassroomByIdOrCode(id);

    if (!classroom) {
      return NextResponse.json(
        { message: "Classroom not found" },
        { status: 404 }
      );
    }

    const isTeacher = isTeacherOfClassroom(user, userId, classroom);

    if (!isTeacher) {
      return NextResponse.json(
        { message: "Only the classroom teacher can mark attendance" },
        { status: 403 }
      );
    }

    const body: AttendanceRequestBody = await req.json();

    const date = body.date || getTodayDate();

    const classroomStudents = classroom.students || [];

    const submittedStudents = body.students || [];

    const attendanceStudents = classroomStudents.map((student) => {
      const submitted = submittedStudents.find((item) => {
        return item.studentId === student.studentId;
      });

      return {
        studentId: student.studentId || "",
        studentName: student.studentName || "",
        studentEmail: student.studentEmail || "",
        status: submitted?.status === "present" ? "present" : "absent",
      };
    });

    const attendance = await Attendance.findOneAndUpdate(
      {
        classroomId: String(classroom._id),
        date,
      },
      {
        classroomId: String(classroom._id),
        classroomName: classroom.name || "",
        teacherId: classroom.teacherId || userId,
        date,
        students: attendanceStudents,
      },
      {
        upsert: true,
        new: true,
        setDefaultsOnInsert: true,
      }
    );

    return NextResponse.json({
      message: "Attendance saved successfully",
      attendance,
    });
  } catch (error) {
    console.log("ATTENDANCE SAVE ERROR:", error);

    return NextResponse.json(
      { message: "Failed to save attendance" },
      { status: 500 }
    );
  }
}