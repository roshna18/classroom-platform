import { connectDB } from "@/lib/db";
import Quiz from "@/models/Quiz";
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

export async function PUT(req: Request, context: RouteContext) {
  try {
    await connectDB();

    const user = await getCurrentUser();

    if (!user || user.role !== "teacher") {
      return NextResponse.json(
        { message: "Only teachers can attach quizzes" },
        { status: 403 }
      );
    }

    const userId = getUserId(user);

    if (!userId) {
      return NextResponse.json(
        { message: "Invalid user session" },
        { status: 401 }
      );
    }

    const { id } = await context.params;
    const { classroomId, classroomName } = await req.json();

    if (!id || !classroomId) {
      return NextResponse.json(
        { message: "Quiz id and classroom id are required" },
        { status: 400 }
      );
    }

    const classroom = await Classroom.findById(classroomId);

    if (!classroom) {
      return NextResponse.json(
        { message: "Classroom not found" },
        { status: 404 }
      );
    }

    const isTeacher =
      classroom.teacherId === userId ||
      classroom.teacherEmail === user.email ||
      classroom.teacherName === user.name;

    if (!isTeacher) {
      return NextResponse.json(
        { message: "You cannot attach quizzes to this classroom" },
        { status: 403 }
      );
    }

    const quiz = await Quiz.findByIdAndUpdate(
      id,
      {
        classroomId,
        classroomName: classroomName || classroom.name || "",
      },
      { new: true }
    );

    if (!quiz) {
      return NextResponse.json(
        { message: "Quiz not found" },
        { status: 404 }
      );
    }

    return NextResponse.json({
      message: "Quiz attached to classroom",
      quiz,
    });
  } catch (error) {
    console.log("QUIZ ATTACH ERROR:", error);

    return NextResponse.json(
      { message: "Failed to attach quiz to classroom" },
      { status: 500 }
    );
  }
}