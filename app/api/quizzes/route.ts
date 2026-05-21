import { connectDB } from "@/lib/db";
import Quiz from "@/models/Quiz";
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

function generateJoinCode() {
  return Math.random().toString(36).substring(2, 8).toUpperCase();
}

async function createUniqueJoinCode() {
  let joinCode = generateJoinCode();

  let existingQuiz = await Quiz.findOne({ joinCode });

  while (existingQuiz) {
    joinCode = generateJoinCode();
    existingQuiz = await Quiz.findOne({ joinCode });
  }

  return joinCode;
}

export async function GET() {
  try {
    await connectDB();

    const quizzes = await Quiz.find().sort({ createdAt: -1 });

    return NextResponse.json(quizzes);
  } catch (error: unknown) {
    let errorMessage = "Unknown error";

    if (error instanceof Error) {
      errorMessage = error.message;
    }

    return NextResponse.json(
      { message: "Failed to fetch quizzes", error: errorMessage },
      { status: 500 }
    );
  }
}

export async function POST(req: Request) {
  try {
    await connectDB();

    const user = await getCurrentUser();

    if (!user || user.role !== "teacher") {
      return NextResponse.json(
        { message: "Only teachers can create quizzes" },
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

    const data = await req.json();

    if (!data.title || !data.title.trim()) {
      return NextResponse.json(
        { message: "Quiz title is required" },
        { status: 400 }
      );
    }

    if (!Array.isArray(data.questions) || data.questions.length === 0) {
      return NextResponse.json(
        { message: "At least one question is required" },
        { status: 400 }
      );
    }

    const joinCode = await createUniqueJoinCode();

    const quiz = await Quiz.create({
      title: data.title.trim(),
      description: data.description?.trim() || "",
      totalMarks: Number(data.totalMarks || 0),
      questions: data.questions,
      classroomId: data.classroomId || "",
      classroomName: data.classroomName || "",
      joinCode,
      createdBy: userId,
      createdByName: user.name || "",
    });

    return NextResponse.json(
      { message: "Quiz created successfully", quiz },
      { status: 201 }
    );
  } catch (error: unknown) {
    let errorMessage = "Unknown error";

    if (error instanceof Error) {
      errorMessage = error.message;
    }

    return NextResponse.json(
      { message: "Failed to create quiz", error: errorMessage },
      { status: 500 }
    );
  }
}