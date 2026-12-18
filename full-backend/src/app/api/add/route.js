import { NextResponse } from "next/server";
import { getServerSession } from "next-auth";
import { authOptions } from "@/app/api/auth/[...nextauth]/route";
import { connectDB } from "@/app/lib/mongodb";
import Item from "@/app/models/Item";

export async function GET() {
  try {
    const session = await getServerSession(authOptions);
    if (!session?.user?.id) {
      return NextResponse.json(
        { success: false, message: "Unauthorized" },
        { status: 401 }
      );
    }

    await connectDB();
    const items = await Item.find({}).populate("userId", "name email").sort({ createdAt: -1 });

    return NextResponse.json({ success: true, items }, { status: 200 });
  } catch (error) {
    return NextResponse.json(
      { success: false, message: error.message },
      { status: 500 }
    );
  }
}

export async function POST(request) {
  try {
    const session = await getServerSession(authOptions);
    if (!session?.user?.id) {
      return NextResponse.json(
        { success: false, message: "Unauthorized" },
        { status: 401 }
      );
    }

    await connectDB();
    const { text } = await request.json();

    if (!text?.trim()) {
      return NextResponse.json(
        { success: false, message: "Text zaroori hai" },
        { status: 400 }
      );
    }

    const item = await Item.create({
      text: text.trim(),
      userId: session.user.id,
    });

    const populatedItem = await Item.findById(item._id).populate("userId", "name email");


    return NextResponse.json({ success: true, item:populatedItem }, { status: 201 });
  } catch (error) {
    return NextResponse.json(
      { success: false, message: error.message },
      { status: 500 }
    );
  }
}