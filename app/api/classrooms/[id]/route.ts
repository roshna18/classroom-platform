import { connectDB } from "@/lib/db";
import Classroom from "@/models/Classroom";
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

type ClassroomStudent = {
  studentId?: string;
  studentName?: string;
  studentEmail?: string;
  joinedAt?: Date;
};

type ClassroomData = {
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

function cleanClassroom(classroom: ClassroomData) {
  return {
    _id: String(classroom._id),
    name: classroom.name || "",
    subject: classroom.subject || "",
    description: classroom.description || "",
    classroomCode: classroom.classroomCode || "",
    teacherId: classroom.teacherId || "",
    teacherName: classroom.teacherName || "",
    teacherEmail: classroom.teacherEmail || "",
    students: classroom.students || [],
    createdAt: classroom.createdAt,
    updatedAt: classroom.updatedAt,
  };
}

type RouteContext = {
  params: Promise<{
    id: string;
  }>;
};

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

    if (!id) {
      return NextResponse.json(
        { message: "Classroom id is required" },
        { status: 400 }
      );
    }

    let classroom: ClassroomData | null = null;

    if (mongoose.Types.ObjectId.isValid(id)) {
      classroom = await Classroom.findById(id).lean<ClassroomData>();
    }

    if (!classroom) {
      classroom = await Classroom.findOne({
        classroomCode: id.toUpperCase(),
      }).lean<ClassroomData>();
    }

    if (!classroom) {
      return NextResponse.json(
        { message: "Classroom not found" },
        { status: 404 }
      );
    }

    const cleanedClassroom = cleanClassroom(classroom);

    const isTeacherById =
      user.role === "teacher" &&
      Boolean(userId) &&
      cleanedClassroom.teacherId === userId;

    const isTeacherByEmail =
      user.role === "teacher" &&
      Boolean(user.email) &&
      Boolean(cleanedClassroom.teacherEmail) &&
      cleanedClassroom.teacherEmail === user.email;

    const isTeacherByName =
      user.role === "teacher" &&
      Boolean(user.name) &&
      Boolean(cleanedClassroom.teacherName) &&
      cleanedClassroom.teacherName === user.name;

    const isStudent =
      user.role === "student" &&
      cleanedClassroom.students.some((student) => {
        return student.studentId === userId;
      });

    const hasAccess =
      isTeacherById || isTeacherByEmail || isTeacherByName || isStudent;

    if (!hasAccess) {
      console.log("CLASSROOM ACCESS DENIED:", {
        classroomId: cleanedClassroom._id,
        classroomTeacherId: cleanedClassroom.teacherId,
        classroomTeacherName: cleanedClassroom.teacherName,
        classroomTeacherEmail: cleanedClassroom.teacherEmail,
        currentUserId: userId,
        currentUserName: user.name,
        currentUserEmail: user.email,
        currentUserRole: user.role,
      });

      return NextResponse.json(
        { message: "You do not have access to this classroom" },
        { status: 403 }
      );
    }

    return NextResponse.json(cleanedClassroom);
  } catch (error) {
    console.log("CLASSROOM DETAIL GET ERROR:", error);

    return NextResponse.json(
      { message: "Failed to fetch classroom" },
      { status: 500 }
    );
  }
}