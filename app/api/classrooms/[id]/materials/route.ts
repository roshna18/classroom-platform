import { connectDB } from "@/lib/db";
import Classroom from "@/models/Classroom";
import ClassroomMaterial from "@/models/ClassroomMaterial";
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

type ClassroomStudent = {
  studentId?: string;
  studentName?: string;
  studentEmail?: string;
  joinedAt?: Date;
};

type ClassroomData = {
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

function cleanClassroom(classroom: ClassroomData) {
  return {
    _id: String(classroom._id),
    name: classroom.name || "",
    subject: classroom.subject || "",
    description: classroom.description || "",
    classroomCode: classroom.classroomCode || "",
    teacherId: classroom.teacherId || "",
    teacherName: classroom.teacherName || "",
    teacherEmail: classroom.teacherEmail || "",
    students: classroom.students || [],
    createdAt: classroom.createdAt,
    updatedAt: classroom.updatedAt,
  };
}

async function findClassroom(id: string) {
  let classroom: ClassroomData | null = null;

  if (mongoose.Types.ObjectId.isValid(id)) {
    classroom = await Classroom.findById(id).lean<ClassroomData>();
  }

  if (!classroom) {
    classroom = await Classroom.findOne({
      classroomCode: id.toUpperCase(),
    }).lean<ClassroomData>();
  }

  return classroom;
}

function checkAccess(classroom: ClassroomData, user: TokenPayload) {
  const cleanedClassroom = cleanClassroom(classroom);
  const userId = getUserId(user);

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

  const isStudent =
    user.role === "student" &&
    cleanedClassroom.students.some((student) => {
      return (
        student.studentId === userId ||
        student.studentEmail === user.email ||
        student.studentName === user.name
      );
    });

  return {
    cleanedClassroom,
    isTeacher: isTeacherById || isTeacherByEmail || isTeacherByName,
    isStudent,
    hasAccess: isTeacherById || isTeacherByEmail || isTeacherByName || isStudent,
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

    if (!id) {
      return NextResponse.json(
        { message: "Classroom id is required" },
        { status: 400 }
      );
    }

    const classroom = await findClassroom(id);

    if (!classroom) {
      return NextResponse.json(
        { message: "Classroom not found" },
        { status: 404 }
      );
    }

    const access = checkAccess(classroom, user);

    if (!access.hasAccess) {
      return NextResponse.json(
        { message: "You do not have access to this classroom" },
        { status: 403 }
      );
    }

    const materials = await ClassroomMaterial.find({
      classroomId: access.cleanedClassroom._id,
    }).sort({ createdAt: -1 });

    return NextResponse.json(materials);
  } catch (error) {
    console.log("CLASSROOM MATERIALS GET ERROR:", error);

    return NextResponse.json(
      { message: "Failed to fetch classroom materials" },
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

    if (user.role !== "teacher") {
      return NextResponse.json(
        { message: "Only teachers can add materials" },
        { status: 403 }
      );
    }

    const { id } = await context.params;

    if (!id) {
      return NextResponse.json(
        { message: "Classroom id is required" },
        { status: 400 }
      );
    }

    const classroom = await findClassroom(id);

    if (!classroom) {
      return NextResponse.json(
        { message: "Classroom not found" },
        { status: 404 }
      );
    }

    const access = checkAccess(classroom, user);

    if (!access.isTeacher) {
      return NextResponse.json(
        { message: "You can only add materials to your own classroom" },
        { status: 403 }
      );
    }

    const data = await req.json();

    const title = String(data.title || "").trim();
    const description = String(data.description || "").trim();
    const materialType = String(data.materialType || "link").trim();
    const url = String(data.url || "").trim();

    if (!title) {
      return NextResponse.json(
        { message: "Material title is required" },
        { status: 400 }
      );
    }

    if (!url) {
      return NextResponse.json(
        { message: "Material URL is required" },
        { status: 400 }
      );
    }

    const allowedTypes = [
      "note",
      "link",
      "pdf",
      "video",
      "assignment",
      "other",
    ];

    const finalMaterialType = allowedTypes.includes(materialType)
      ? materialType
      : "link";

    const material = await ClassroomMaterial.create({
      classroomId: access.cleanedClassroom._id,
      classroomName: access.cleanedClassroom.name,
      title,
      description,
      materialType: finalMaterialType,
      url,
      postedById: getUserId(user),
      postedByName: user.name || "",
      postedByEmail: user.email || "",
    });

    return NextResponse.json(
      {
        message: "Material added successfully",
        material,
      },
      { status: 201 }
    );
  } catch (error) {
    console.log("CLASSROOM MATERIALS POST ERROR:", error);

    return NextResponse.json(
      { message: "Failed to add classroom material" },
      { status: 500 }
    );
  }
}