import { connectDB } from "@/lib/db";
import Classroom from "@/models/Classroom";
import ClassroomMessage from "@/models/ClassroomMessage";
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

async function canAccessClassroom(classroomId: string, user: TokenPayload) {
  const userId = getUserId(user);

  const classroom = await Classroom.findById(classroomId);

  if (!classroom) {
    return false;
  }

  const isTeacher = classroom.teacherId === userId;

  const isStudent = classroom.students.some(
    (student: { studentId: string }) => student.studentId === userId
  );

  return isTeacher || isStudent;
}

type RouteContext = {
  params: Promise<{
    id: string;
  }>;
};

export async function GET(req: Request, context: RouteContext) {
  try {
    await connectDB();

    const user = await getCurrentUser();

    if (!user) {
      return NextResponse.json(
        { message: "Unauthorized" },
        { status: 401 }
      );
    }

    const { id } = await context.params;

    const hasAccess = await canAccessClassroom(id, user);

    if (!hasAccess) {
      return NextResponse.json(
        { message: "Classroom not found or access denied" },
        { status: 404 }
      );
    }

    const messages = await ClassroomMessage.find({
      classroomId: id,
    }).sort({ createdAt: 1 });

    return NextResponse.json(messages);
  } catch (error) {
    console.log("CLASSROOM MESSAGE GET ERROR:", error);

    return NextResponse.json(
      { message: "Failed to fetch messages" },
      { status: 500 }
    );
  }
}

export async function POST(req: Request, context: RouteContext) {
  try {
    await connectDB();

    const user = await getCurrentUser();

    if (!user) {
      return NextResponse.json(
        { message: "Unauthorized" },
        { status: 401 }
      );
    }

    const { id } = await context.params;

    const hasAccess = await canAccessClassroom(id, user);

    if (!hasAccess) {
      return NextResponse.json(
        { message: "Classroom not found or access denied" },
        { status: 404 }
      );
    }

    const { message } = await req.json();

    if (!message || !message.trim()) {
      return NextResponse.json(
        { message: "Message is required" },
        { status: 400 }
      );
    }

    const newMessage = await ClassroomMessage.create({
      classroomId: id,
      senderId: getUserId(user),
      senderName: user.name || "User",
      senderRole: user.role,
      message: message.trim(),
    });

    return NextResponse.json(
      {
        message: "Message sent successfully",
        chatMessage: newMessage,
      },
      { status: 201 }
    );
  } catch (error) {
    console.log("CLASSROOM MESSAGE POST ERROR:", error);

    return NextResponse.json(
      { message: "Failed to send message" },
      { status: 500 }
    );
  }
}