import { connectDB } from "@/lib/db";
import Result from "@/models/Result";
import { NextResponse } from "next/server";

type RouteContext = {
  params: Promise<{
    id: string;
  }>;
};

export async function PUT(req: Request, context: RouteContext) {
  try {
    await connectDB();

    const { id } = await context.params;
    const data = await req.json();

    const updatedResult = await Result.findByIdAndUpdate(
      id,
      {
        score: data.score,
        answers: data.answers,
        status: "graded",
      },
      { returnDocument: "after" }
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