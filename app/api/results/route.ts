import { connectDB } from "@/lib/db";
import Result from "@/models/Result";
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

export async function GET() {
  try {
    await connectDB();

    const user = await getCurrentUser();

    if (!user) {
      return NextResponse.json(
        { message: "Unauthorized" },
        { status: 401 }
      );
    }

    const userId = getUserId(user);

    if (!userId) {
      return NextResponse.json(
        { message: "Invalid user session" },
        { status: 401 }
      );
    }

    let results;

    if (user.role === "teacher") {
      results = await Result.find().sort({ createdAt: -1 });
    } else {
      results = await Result.find({ studentId: userId }).sort({
        createdAt: -1,
      });
    }

    return NextResponse.json(results);
  } catch (error: unknown) {
    let errorMessage = "Unknown error";

    if (error instanceof Error) {
      errorMessage = error.message;
    }

    return NextResponse.json(
      { message: "Failed to fetch results", error: errorMessage },
      { status: 500 }
    );
  }
}

export async function POST(req: Request) {
  try {
    await connectDB();

    const user = await getCurrentUser();

    if (!user) {
      return NextResponse.json(
        { message: "Unauthorized" },
        { status: 401 }
      );
    }

    if (user.role !== "student") {
      return NextResponse.json(
        { message: "Only students can submit quiz results" },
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

    if (!data.quizId) {
      return NextResponse.json(
        { message: "Quiz id is required" },
        { status: 400 }
      );
    }

    const existingResult = await Result.findOne({
      quizId: data.quizId,
      studentId: userId,
    });

    if (existingResult) {
      return NextResponse.json(
        { message: "You have already submitted this quiz" },
        { status: 409 }
      );
    }

    const result = await Result.create({
      quizId: data.quizId,
      quizTitle: data.quizTitle || "Untitled Quiz",
      classroomId: data.classroomId || "",
      classroomName: data.classroomName || "",
      score: Number(data.score || 0),
      totalMarks: Number(data.totalMarks || 0),
      totalQuestions: Number(data.totalQuestions || 0),
      answers: Array.isArray(data.answers) ? data.answers : [],
      studentId: userId,
      studentName: user.name || "",
      studentEmail: user.email || "",
      status: "pending",
    });

    return NextResponse.json(
      { message: "Result saved successfully", result },
      { status: 201 }
    );
  } catch (error: unknown) {
    console.log("RESULT SAVE ERROR:", error);

    let errorMessage = "Unknown error";

    if (error instanceof Error) {
      errorMessage = error.message;
    }

    return NextResponse.json(
      { message: "Failed to save result", error: errorMessage },
      { status: 500 }
    );
  }
}