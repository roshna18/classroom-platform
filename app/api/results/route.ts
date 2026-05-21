import { connectDB } from "@/lib/db";
import Result from "@/models/Result";
import { NextResponse } from "next/server";
import jwt from "jsonwebtoken";
import { cookies } from "next/headers";

type TokenPayload = {
  userId: string;
  name: string;
  email: string;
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

    let results;

    if (user.role === "teacher") {
      results = await Result.find().sort({ createdAt: -1 });
    } else {
      results = await Result.find({ studentId: user.userId }).sort({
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

    const data = await req.json();

    const result = await Result.create({
      ...data,
      studentId: user.userId,
      studentName: user.name,
      studentEmail: user.email,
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