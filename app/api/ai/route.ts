import { connectDB } from "@/lib/db";
import AiHistory from "@/models/AiHistory";
import { NextResponse } from "next/server";
import jwt from "jsonwebtoken";
import { cookies } from "next/headers";
import { GoogleGenerativeAI } from "@google/generative-ai";

type UserRole = "teacher" | "student";

type TokenPayload = {
  userId?: string;
  id?: string;
  _id?: string;
  name: string;
  email: string;
  role: UserRole;
};

type AiRequestBody = {
  prompt?: string;
  toolType?: string;
  classroomId?: string;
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

function getUserId(user: TokenPayload) {
  return user.userId || user.id || user._id || "";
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

function buildPrompt(role: UserRole, toolType: string, prompt: string) {
  const shortPrompt = prompt.slice(0, 2500);

  if (role === "student" && toolType === "doubt") {
    return `
You are a helpful tutor. Answer briefly but clearly.
Use simple steps and one example if needed.
Do not write a very long answer.

Student doubt:
${shortPrompt}
`;
  }

  if (role === "student" && toolType === "explain") {
    return `
Explain this topic simply.

Use:
- short explanation
- key points
- one example
- quick summary

Topic:
${shortPrompt}
`;
  }

  if (role === "student" && toolType === "flashcards") {
    return `
Create 5 short revision flashcards only.

Format:
1. Q: ...
   A: ...

Lesson:
${shortPrompt}
`;
  }

  if (role === "teacher" && toolType === "question-generator") {
    return `
Create a small classroom quiz.

Include only:
- 3 MCQs
- 2 short answer questions
- answers
- marks

Topic:
${shortPrompt}
`;
  }

  if (role === "teacher" && toolType === "summary") {
    return `
Create a short lesson summary.

Include:
- key points
- simple explanation
- 2 possible quiz questions

Content:
${shortPrompt}
`;
  }

  return `
Answer this educational request briefly and clearly:

${shortPrompt}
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
      maxOutputTokens: 700,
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
    await connectDB();

    const user = await getCurrentUser();

    if (!user) {
      return NextResponse.json(
        { message: "Unauthorized" },
        { status: 401 }
      );
    }

    const body: AiRequestBody = await req.json();

    const prompt = body.prompt?.trim();
    const toolType = body.toolType?.trim();
    const classroomId = body.classroomId || "";

    if (!prompt || !toolType) {
      return NextResponse.json(
        { message: "Prompt and tool type are required" },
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

    const allowedStudentTools = ["doubt", "explain", "flashcards"];
    const allowedTeacherTools = ["question-generator", "summary"];

    if (
      user.role === "student" &&
      !allowedStudentTools.includes(toolType)
    ) {
      return NextResponse.json(
        { message: "This AI tool is not allowed for students" },
        { status: 403 }
      );
    }

    if (
      user.role === "teacher" &&
      !allowedTeacherTools.includes(toolType)
    ) {
      return NextResponse.json(
        { message: "This AI tool is not allowed for teachers" },
        { status: 403 }
      );
    }

    const finalPrompt = buildPrompt(user.role, toolType, prompt);

    const genAI = new GoogleGenerativeAI(process.env.GEMINI_API_KEY);

    const response = await generateLightweightResponse(genAI, finalPrompt);

    await AiHistory.create({
      userId: getUserId(user),
      userName: user.name,
      role: user.role,
      classroomId,
      toolType,
      prompt,
      response,
    });

    return NextResponse.json({
      message: "AI response generated",
      response,
    });
  } catch (error) {
    console.log("AI ERROR:", error);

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