import { NextResponse } from "next/server";
import { getServerSession } from "next-auth";
// import { authOptions } from "@/lib/auth";
import { authOptions } from "../auth/[...nextauth]/route";
// import connectDB from "@/lib/db";
import { connectDB } from "@/app/lib/mongodb";
import GalleryImage from "@/app/models/GalleryImage";

export async function GET() {
  try {
    const session = await getServerSession(authOptions);
    if (!session?.user?.id) {
      return NextResponse.json({ message: "Unauthorized" }, { status: 401 });
    }

    await connectDB();
    const images = await GalleryImage.find({ userId: session.user.id }).sort({
      createdAt: -1,
    });

    return NextResponse.json({ images }, { status: 200 });
  } catch (error) {
    console.error("GET /api/gallery error:", error);
    return NextResponse.json(
      { message: "Failed to load gallery images" },
      { status: 500 }
    );
  }
}

export async function POST(request) {
  try {
    const session = await getServerSession(authOptions);
    if (!session?.user?.id) {
      return NextResponse.json({ message: "Unauthorized" }, { status: 401 });
    }

    const body = await request.json();
    const { url, publicId = "", name = "Uploaded image" } = body;

    if (!url || typeof url !== "string") {
      return NextResponse.json(
        { message: "Image URL is required" },
        { status: 400 }
      );
    }

    await connectDB();
    const image = await GalleryImage.create({
      url,
      publicId,
      name,
      userId: session.user.id,
    });

    return NextResponse.json({ image }, { status: 201 });
  } catch (error) {
    console.error("POST /api/gallery error:", error);
    return NextResponse.json(
      { message: "Failed to save gallery image" },
      { status: 500 }
    );
  }
}