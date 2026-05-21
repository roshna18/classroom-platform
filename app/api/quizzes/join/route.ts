import { connectDB } from "@/lib/db";
import Quiz from "@/models/Quiz";
import { NextResponse } from "next/server";

export async function POST(req: Request) {
  try {
    await connectDB();

    const { joinCode } = await req.json();

    if (!joinCode) {
      return NextResponse.json(
        { message: "Join code is required" },
        { status: 400 }
      );
    }

    const quiz = await Quiz.findOne({
      joinCode: joinCode.toUpperCase(),
    });

    if (!quiz) {
      return NextResponse.json(
        { message: "Invalid join code" },
        { status: 404 }
      );
    }

    return NextResponse.json(quiz);
  } catch (error: unknown) {
    let errorMessage = "Unknown error";

    if (error instanceof Error) {
      errorMessage = error.message;
    }

    return NextResponse.json(
      { message: "Failed to join quiz", error: errorMessage },
      { status: 500 }
    );
  }
}