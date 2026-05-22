import { NextResponse } from "next/server";
import jwt from "jsonwebtoken";
import { cookies } from "next/headers";
import { GoogleGenerativeAI } from "@google/generative-ai";

type UserRole = "teacher" | "student";

type TokenPayload = {
  role: UserRole;
};

type ClassroomDoubtRequestBody = {
  question?: string;
  classroomName?: string;
  subject?: string;
  role?: UserRole;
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

function getGeminiErrorStatus(error: unknown) {
  if (
    typeof error === "object" &&
    error !== null &&
    "status" in error
  ) {
    return Number((error as { status?: number }).status);
  }

  return 0;
}

function sleep(ms: number) {
  return new Promise((resolve) => setTimeout(resolve, ms));
}

function buildClassroomPrompt(
  question: string,
  classroomName: string,
  subject: string,
  role: UserRole
) {
  const shortQuestion = question.slice(0, 2000);

  return `
You are a classroom learning helper.

Classroom: ${classroomName}
Subject: ${subject}
Role: ${role}

Answer briefly and clearly.
Use simple language.
If needed, give steps and one example.
Keep it under 180 words.

Question:
${shortQuestion}
`;
}

async function generateLightweightResponse(
  genAI: GoogleGenerativeAI,
  promptText: string
) {
  const model = genAI.getGenerativeModel({
    model: "gemini-2.0-flash-lite",
    generationConfig: {
      temperature: 0.4,
      maxOutputTokens: 500,
    },
  });

  try {
    const result = await model.generateContent(promptText);
    return result.response.text();
  } catch (error) {
    const status = getGeminiErrorStatus(error);

    if (status === 503 || status === 429) {
      await sleep(20000);

      const retryResult = await model.generateContent(promptText);
      return retryResult.response.text();
    }

    throw error;
  }
}

export async function POST(req: Request) {
  try {
    const user = await getCurrentUser();

    if (!user) {
      return NextResponse.json(
        { message: "Unauthorized" },
        { status: 401 }
      );
    }

    const body: ClassroomDoubtRequestBody = await req.json();

    const question = body.question?.trim();
    const classroomName = body.classroomName?.trim() || "Classroom";
    const subject = body.subject?.trim() || "General";
    const role = body.role || user.role;

    if (!question) {
      return NextResponse.json(
        { message: "Question is required" },
        { status: 400 }
      );
    }

    if (!process.env.JWT_SECRET) {
      return NextResponse.json(
        { message: "JWT secret is missing" },
        { status: 500 }
      );
    }

    if (!process.env.GEMINI_API_KEY) {
      return NextResponse.json(
        { message: "Gemini API key is missing" },
        { status: 500 }
      );
    }

    const prompt = buildClassroomPrompt(
      question,
      classroomName,
      subject,
      role
    );

    const genAI = new GoogleGenerativeAI(process.env.GEMINI_API_KEY);

    const answer = await generateLightweightResponse(genAI, prompt);

    return NextResponse.json({ answer });
  } catch (error) {
    console.log("CLASSROOM AI ERROR:", error);

    const status = getGeminiErrorStatus(error);

    if (status === 429) {
      return NextResponse.json(
        {
          message:
            "AI quota is currently exhausted. Please wait and try again later, or use a Gemini key from a project with available quota.",
        },
        { status: 429 }
      );
    }

    if (status === 503) {
      return NextResponse.json(
        {
          message:
            "AI is temporarily busy. Please try again in a few seconds.",
        },
        { status: 503 }
      );
    }

    return NextResponse.json(
      {
        message:
          "AI could not generate a response right now. Please try again.",
      },
      { status: 500 }
    );
  }
}