import { connectDB } from "@/lib/db";
import Classroom from "@/models/Classroom";
import Result from "@/models/Result";
import { NextResponse } from "next/server";
import jwt from "jsonwebtoken";
import { cookies } from "next/headers";
import mongoose from "mongoose";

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

type RouteContext = {
  params: Promise<{
    id: string;
  }>;
};

async function findClassroomByIdOrCode(id: string) {
  if (mongoose.Types.ObjectId.isValid(id)) {
    const classroomById = await Classroom.findById(id);

    if (classroomById) {
      return classroomById;
    }
  }

  return Classroom.findOne({
    classroomCode: id.toUpperCase(),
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

    if (!id) {
      return NextResponse.json(
        { message: "Classroom id is required" },
        { status: 400 }
      );
    }

    const classroom = await findClassroomByIdOrCode(id);

    if (!classroom) {
      return NextResponse.json(
        { message: "Classroom not found" },
        { status: 404 }
      );
    }

    const userId = getUserId(user);
    const userEmail = user.email || "";
    const userName = user.name || "";

    const isTeacher =
      user.role === "teacher" &&
      (classroom.teacherId === userId ||
        classroom.teacherEmail === userEmail ||
        classroom.teacherName === userName);

    const isStudent =
      user.role === "student" &&
      classroom.students.some((student: ClassroomStudent) => {
        return (
          student.studentId === userId ||
          student.studentEmail === userEmail ||
          student.studentName === userName
        );
      });

    if (!isTeacher && !isStudent) {
      return NextResponse.json(
        { message: "You do not have access to this classroom" },
        { status: 403 }
      );
    }

    const query =
      user.role === "teacher"
        ? { classroomId: String(classroom._id) }
        : { classroomId: String(classroom._id), studentId: userId };

    const results = await Result.find(query).sort({ createdAt: -1 });

    return NextResponse.json(results);
  } catch (error) {
    console.log("CLASSROOM RESULTS GET ERROR:", error);

    return NextResponse.json(
      { message: "Failed to fetch classroom results" },
      { status: 500 }
    );
  }
}