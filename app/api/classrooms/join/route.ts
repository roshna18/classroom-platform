import { connectDB } from "@/lib/db";
import Classroom from "@/models/Classroom";
import { NextResponse } from "next/server";
import jwt from "jsonwebtoken";
import { cookies } from "next/headers";

type TokenPayload = {
  userId?: string;
  id?: string;
  _id?: string;
  name?: string;
  email?: string;
  role: "teacher" | "student";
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

type ClassroomStudent = {
  studentId?: string;
  studentName?: string;
  studentEmail?: string;
};

type ClassroomDocument = {
  _id: unknown;
  name?: string;
  subject?: string;
  description?: string;
  classroomCode?: string;
  teacherId?: string;
  teacherName?: string;
  teacherEmail?: string;
  students?: ClassroomStudent[];
  createdAt?: Date;
  updatedAt?: Date;
  toObject?: () => ClassroomDocument;
};

function cleanClassroom(classroom: ClassroomDocument) {
  const plainClassroom = classroom.toObject ? classroom.toObject() : classroom;

  return {
    _id: String(plainClassroom._id),
    name: plainClassroom.name || "",
    subject: plainClassroom.subject || "",
    description: plainClassroom.description || "",
    classroomCode: plainClassroom.classroomCode || "",
    teacherId: plainClassroom.teacherId || "",
    teacherName: plainClassroom.teacherName || "",
    teacherEmail: plainClassroom.teacherEmail || "",
    students: plainClassroom.students || [],
    createdAt: plainClassroom.createdAt,
    updatedAt: plainClassroom.updatedAt,
  };
}

export async function POST(req: Request) {
  try {
    await connectDB();

    const user = await getCurrentUser();

    if (!user || user.role !== "student") {
      return NextResponse.json(
        { message: "Only students can join classrooms" },
        { status: 403 }
      );
    }

    const userId = getUserId(user);
    const userEmail = user.email || "";
    const userName = user.name || "";

    if (!userId && !userEmail) {
      return NextResponse.json(
        { message: "Invalid user token" },
        { status: 401 }
      );
    }

    const { classroomCode } = await req.json();

    if (!classroomCode || !classroomCode.trim()) {
      return NextResponse.json(
        { message: "Classroom code is required" },
        { status: 400 }
      );
    }

    const classroom = await Classroom.findOne({
      classroomCode: classroomCode.trim().toUpperCase(),
    });

    if (!classroom) {
      return NextResponse.json(
        { message: "Invalid classroom code" },
        { status: 404 }
      );
    }

    const alreadyJoined = classroom.students.some(
      (student: ClassroomStudent) => {
        return (
          student.studentId === userId ||
          student.studentEmail === userEmail ||
          student.studentName === userName
        );
      }
    );

    if (!alreadyJoined) {
      classroom.students.push({
        studentId: userId,
        studentName: userName,
        studentEmail: userEmail,
      });

      await classroom.save();
    }

    return NextResponse.json({
      message: "Joined classroom successfully",
      classroom: cleanClassroom(classroom),
    });
  } catch (error) {
    console.log("JOIN CLASSROOM ERROR:", error);

    return NextResponse.json(
      { message: "Failed to join classroom" },
      { status: 500 }
    );
  }
}