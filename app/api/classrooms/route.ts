import { connectDB } from "@/lib/db";
import Classroom from "@/models/Classroom";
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

type ClassroomStudent = {
  studentId?: string;
  studentName?: string;
  studentEmail?: string;
  joinedAt?: Date;
};

type ClassroomDocument = {
  _id: unknown;
  name?: string;
  subject?: string;
  description?: string;
  classroomCode?: string;
  teacherId?: string;
  teacherName?: string;
  teacherEmail?: string;
  students?: ClassroomStudent[];
  createdAt?: Date;
  updatedAt?: Date;
  toObject?: () => ClassroomDocument;
};

function cleanClassroom(classroom: ClassroomDocument) {
  const plainClassroom = classroom.toObject ? classroom.toObject() : classroom;

  return {
    _id: String(plainClassroom._id),
    name: plainClassroom.name || "",
    subject: plainClassroom.subject || "",
    description: plainClassroom.description || "",
    classroomCode: plainClassroom.classroomCode || "",
    teacherId: plainClassroom.teacherId || "",
    teacherName: plainClassroom.teacherName || "",
    teacherEmail: plainClassroom.teacherEmail || "",
    students: plainClassroom.students || [],
    createdAt: plainClassroom.createdAt,
    updatedAt: plainClassroom.updatedAt,
  };
}

function generateClassroomCode() {
  return Math.random().toString(36).substring(2, 8).toUpperCase();
}

async function createUniqueClassroomCode() {
  let classroomCode = generateClassroomCode();

  let existing = await Classroom.findOne({ classroomCode });

  while (existing) {
    classroomCode = generateClassroomCode();
    existing = await Classroom.findOne({ classroomCode });
  }

  return classroomCode;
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
    const userEmail = user.email || "";
    const userName = user.name || "";

    if (!userId && !userEmail && !userName) {
      return NextResponse.json(
        { message: "Invalid user session" },
        { status: 401 }
      );
    }

    let classrooms;

    if (user.role === "teacher") {
      classrooms = await Classroom.find({
        $or: [
          { teacherId: userId },
          { teacherEmail: userEmail },
          { teacherName: userName },
        ],
      }).sort({ createdAt: -1 });
    } else {
      classrooms = await Classroom.find({
        $or: [
          { "students.studentId": userId },
          { "students.studentEmail": userEmail },
          { "students.studentName": userName },
        ],
      }).sort({ createdAt: -1 });
    }

    return NextResponse.json(classrooms.map(cleanClassroom));
  } catch (error) {
    console.log("CLASSROOM GET ERROR:", error);

    return NextResponse.json(
      { message: "Failed to fetch classrooms" },
      { status: 500 }
    );
  }
}

export async function POST(req: Request) {
  try {
    await connectDB();

    const user = await getCurrentUser();

    if (!user || user.role !== "teacher") {
      return NextResponse.json(
        { message: "Only teachers can create classrooms" },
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

    const { name, subject, description } = await req.json();

    if (!name || !name.trim()) {
      return NextResponse.json(
        { message: "Classroom name is required" },
        { status: 400 }
      );
    }

    const classroomCode = await createUniqueClassroomCode();

    const classroom = await Classroom.create({
      name: name.trim(),
      subject: subject?.trim() || "",
      description: description?.trim() || "",
      classroomCode,
      teacherId: userId,
      teacherName: user.name || "",
      teacherEmail: user.email || "",
      students: [],
    });

    return NextResponse.json(
      {
        message: "Classroom created successfully",
        classroom: cleanClassroom(classroom),
      },
      { status: 201 }
    );
  } catch (error) {
    console.log("CLASSROOM CREATE ERROR:", error);

    return NextResponse.json(
      { message: "Failed to create classroom" },
      { status: 500 }
    );
  }
}