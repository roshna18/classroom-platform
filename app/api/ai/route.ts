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

function buildPrompt(role: UserRole, toolType: string, prompt: string) {
  if (role === "student" && toolType === "doubt") {
    return `
You are a friendly AI tutor for school students.

Rules:
- Explain clearly and simply.
- Do not just give the final answer.
- Teach step by step.
- Use examples if helpful.
- Keep the tone encouraging.

Student doubt:
${prompt}
`;
  }

  if (role === "student" && toolType === "explain") {
    return `
You are a friendly AI tutor for school students.

Explain this lesson/topic in a beginner-friendly way.

Include:
- Simple explanation
- Important key points
- One easy example
- Quick revision summary

Lesson/topic:
${prompt}
`;
  }

  if (role === "student" && toolType === "flashcards") {
    return `
Create useful study flashcards from this lesson.

Return in this exact format:

1. Q: ...
   A: ...

2. Q: ...
   A: ...

Make the questions clear and useful for revision.

Lesson:
${prompt}
`;
  }

  if (role === "teacher" && toolType === "question-generator") {
    return `
You are helping a teacher generate quiz questions.

Create questions from the lesson below.

Include:
- 5 single correct MCQs
- 3 multiple correct MCQs
- 3 short answer questions
- 2 long answer questions
- marks for each question
- correct answers
- keep questions classroom-friendly

Lesson/topic:
${prompt}
`;
  }

  if (role === "teacher" && toolType === "summary") {
    return `
Create a classroom-friendly lesson summary.

Include:
- key points
- simple explanation
- examples
- revision notes
- possible quiz questions

Content:
${prompt}
`;
  }

  return `
Help with the following educational task in a clear and useful way:

${prompt}
`;
}

export async function POST(req: Request) {
  try {
    await connectDB();

    const user = await getCurrentUser();

    if (!user) {
      return NextResponse.json({ message: "Unauthorized" }, { status: 401 });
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

    const genAI = new GoogleGenerativeAI(process.env.GEMINI_API_KEY);

    const model = genAI.getGenerativeModel({
      model: "gemini-2.5-flash",
    });

    const finalPrompt = buildPrompt(user.role, toolType, prompt);

    const result = await model.generateContent(finalPrompt);
    const response = result.response.text();

    const userId = user.userId || user.id || user._id || "";

    await AiHistory.create({
      userId,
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

    return NextResponse.json(
      { message: "Failed to generate AI response" },
      { status: 500 }
    );
  }
}