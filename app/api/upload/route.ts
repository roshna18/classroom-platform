import { NextResponse } from "next/server";
import { v2 as cloudinary } from "cloudinary";
import jwt from "jsonwebtoken";
import { cookies } from "next/headers";

cloudinary.config({
  cloud_name: process.env.CLOUDINARY_CLOUD_NAME,
  api_key: process.env.CLOUDINARY_API_KEY,
  api_secret: process.env.CLOUDINARY_API_SECRET,
});

type TokenPayload = {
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

export async function POST(req: Request) {
  try {
    const user = await getCurrentUser();

    if (!user) {
      return NextResponse.json(
        { message: "Unauthorized" },
        { status: 401 }
      );
    }

    if (user.role !== "teacher") {
      return NextResponse.json(
        { message: "Only teachers can upload files" },
        { status: 403 }
      );
    }

    const formData = await req.formData();

    const file = formData.get("file") as File | null;

    if (!file) {
      return NextResponse.json(
        { message: "No file uploaded" },
        { status: 400 }
      );
    }

    const bytes = await file.arrayBuffer();
    const buffer = Buffer.from(bytes);

    const uploadResult = await new Promise<{
      secure_url: string;
      resource_type: string;
    }>((resolve, reject) => {
      cloudinary.uploader
        .upload_stream(
          {
            resource_type: "auto",
            folder: "classroom-materials",
          },
          (error, result) => {
            if (error || !result) {
              reject(error);
              return;
            }

            resolve({
              secure_url: result.secure_url,
              resource_type: result.resource_type,
            });
          }
        )
        .end(buffer);
    });

    return NextResponse.json({
      message: "File uploaded successfully",
      url: uploadResult.secure_url,
      resourceType: uploadResult.resource_type,
    });
  } catch (error) {
    console.log("UPLOAD ERROR:", error);

    return NextResponse.json(
      { message: "Failed to upload file" },
      { status: 500 }
    );
  }
}