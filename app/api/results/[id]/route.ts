import { connectDB } from "@/lib/db";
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

type RouteContext = {
  params: Promise<{
    id: string;
  }>;
};

export async function PUT(req: Request, context: RouteContext) {
  try {
    await connectDB();

    const user = await getCurrentUser();

    if (!user) {
      return NextResponse.json(
        { message: "Unauthorized" },
        { status: 401 }
      );
    }

    if (user.role !== "teacher") {
      return NextResponse.json(
        { message: "Only teachers can grade results" },
        { status: 403 }
      );
    }

    const { id } = await context.params;

    if (!id || !mongoose.Types.ObjectId.isValid(id)) {
      return NextResponse.json(
        { message: "Invalid result id" },
        { status: 400 }
      );
    }

    const data = await req.json();

    const updatedResult = await Result.findByIdAndUpdate(
      id,
      {
        score: Number(data.score || 0),
        answers: Array.isArray(data.answers) ? data.answers : [],
        status: "graded",
      },
      { new: true }
    );

    if (!updatedResult) {
      return NextResponse.json(
        { message: "Result not found" },
        { status: 404 }
      );
    }

    return NextResponse.json({
      message: "Result graded successfully",
      result: updatedResult,
    });
  } catch (error: unknown) {
    let errorMessage = "Unknown error";

    if (error instanceof Error) {
      errorMessage = error.message;
    }

    return NextResponse.json(
      { message: "Failed to grade result", error: errorMessage },
      { status: 500 }
    );
  }
}