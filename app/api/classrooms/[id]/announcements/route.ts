import { connectDB } from "@/lib/db";
import Classroom from "@/models/Classroom";
import Announcement from "@/models/Announcement";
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

type ClassroomStudent = {
  studentId?: string;
};

type ClassroomDocument = {
  _id: unknown;
  teacherId?: string;
  teacherName?: string;
  teacherEmail?: string;
  students?: ClassroomStudent[];
  toObject?: () => ClassroomDocument;
};

type RouteContext = {
  params: Promise<{
    id: string;
  }>;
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

function cleanClassroom(classroom: ClassroomDocument) {
  const plainClassroom = classroom.toObject ? classroom.toObject() : classroom;

  return {
    _id: String(plainClassroom._id),
    teacherId: plainClassroom.teacherId || "",
    teacherName: plainClassroom.teacherName || "",
    teacherEmail: plainClassroom.teacherEmail || "",
    students: plainClassroom.students || [],
  };
}

async function getClassroomAndCheckAccess(classroomId: string, user: TokenPayload) {
  const userId = getUserId(user);

  const classroom = await Classroom.findById(classroomId);

  if (!classroom) {
    return {
      classroom: null,
      hasAccess: false,
      isTeacher: false,
    };
  }

  const cleanedClassroom = cleanClassroom(classroom);

  const isTeacherById =
    user.role === "teacher" &&
    Boolean(userId) &&
    cleanedClassroom.teacherId === userId;

  const isTeacherByEmail =
    user.role === "teacher" &&
    Boolean(user.email) &&
    Boolean(cleanedClassroom.teacherEmail) &&
    cleanedClassroom.teacherEmail === user.email;

  const isTeacherByName =
    user.role === "teacher" &&
    Boolean(user.name) &&
    Boolean(cleanedClassroom.teacherName) &&
    cleanedClassroom.teacherName === user.name;

  const isTeacher = isTeacherById || isTeacherByEmail || isTeacherByName;

  const isStudent =
    user.role === "student" &&
    cleanedClassroom.students.some((student) => {
      return student.studentId === userId;
    });

  return {
    classroom: cleanedClassroom,
    hasAccess: isTeacher || isStudent,
    isTeacher,
  };
}

export async function GET(_req: Request, context: RouteContext) {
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

    const access = await getClassroomAndCheckAccess(id, user);

    if (!access.classroom) {
      return NextResponse.json(
        { message: "Classroom not found" },
        { status: 404 }
      );
    }

    if (!access.hasAccess) {
      return NextResponse.json(
        { message: "You do not have access to this classroom" },
        { status: 403 }
      );
    }

    const announcements = await Announcement.find({
      classroomId: access.classroom._id,
    }).sort({ createdAt: -1 });

    return NextResponse.json(announcements);
  } catch (error) {
    console.log("ANNOUNCEMENT GET ERROR:", error);

    return NextResponse.json(
      { message: "Failed to fetch announcements" },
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

    const access = await getClassroomAndCheckAccess(id, user);

    if (!access.classroom) {
      return NextResponse.json(
        { message: "Classroom not found" },
        { status: 404 }
      );
    }

    if (!access.hasAccess || !access.isTeacher) {
      return NextResponse.json(
        { message: "Only the classroom teacher can post announcements" },
        { status: 403 }
      );
    }

    const { title, message } = await req.json();

    if (!title || !title.trim() || !message || !message.trim()) {
      return NextResponse.json(
        { message: "Title and message are required" },
        { status: 400 }
      );
    }

    const userId = getUserId(user);

    const announcement = await Announcement.create({
      classroomId: access.classroom._id,
      title: title.trim(),
      message: message.trim(),
      teacherId: userId,
      teacherName: user.name || access.classroom.teacherName || "Teacher",
    });

    return NextResponse.json(
      {
        message: "Announcement posted successfully",
        announcement,
      },
      { status: 201 }
    );
  } catch (error) {
    console.log("ANNOUNCEMENT POST ERROR:", error);

    return NextResponse.json(
      { message: "Failed to post announcement" },
      { status: 500 }
    );
  }
}