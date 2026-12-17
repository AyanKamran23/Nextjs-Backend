import { NextResponse } from "next/server";
import mongoose from "mongoose";
import { getServerSession } from "next-auth";
import { authOptions } from "@/app/api/auth/[...nextauth]/route";
import { connectDB } from "@/app/lib/mongodb";
import Item from "@/app/models/Item";

function canAccessItem(item, session) {
  if (!session?.user?.id) return false;
  const role = (session?.user?.role || "").toString().trim().toLowerCase();
  if (role === "admin") return true;
  if (!item?.userId) return false;

  const itemOwnerId =
    typeof item.userId === "object"
      ? item.userId._id?.toString()
      : item.userId.toString();

  return itemOwnerId === session.user.id.toString();
}

export async function PATCH(request, context) {
  try {
    const session = await getServerSession(authOptions);
    if (!session?.user?.id) {
      return NextResponse.json(
        { success: false, message: "Unauthorized" },
        { status: 401 }
      );
    }

    const { id } = await context.params;
    if (!mongoose.Types.ObjectId.isValid(id)) {
      return NextResponse.json(
        { success: false, message: "Invalid ID" },
        { status: 400 }
      );
    }

    await connectDB();
    const item = await Item.findById(id);
    if (!item) {
      return NextResponse.json(
        { success: false, message: "Item nahi mila" },
        { status: 404 }
      );
    }

    if (!canAccessItem(item, session)) {
      return NextResponse.json(
        {
          success: false,
          message: "Forbidden: Sirf owner ya admin edit kar sakta hai",
        },
        { status: 403 }
      );
    }

    const body = await request.json();
    const hasText = typeof body.text === "string";
    const hasImageUrl = typeof body.imageUrl === "string";

    if (!hasText && !hasImageUrl) {
      return NextResponse.json(
        { success: false, message: "Text ya imageUrl zaroori hai" },
        { status: 400 }
      );
    }

    if (hasText) {
      if (!body.text.trim()) {
        return NextResponse.json(
          { success: false, message: "Text zaroori hai" },
          { status: 400 }
        );
      }
      item.text = body.text.trim();
    }

    if (hasImageUrl) {
      item.imageUrl = body.imageUrl.trim();
    }

    await item.save();

    const updatedItem = await Item.findById(item._id).populate(
      "userId",
      "name email"
    );

    return NextResponse.json(
      { success: true, item: updatedItem },
      { status: 200 }
    );
  } catch (error) {
    return NextResponse.json(
      { success: false, message: error.message },
      { status: 500 }
    );
  }
}

export async function DELETE(request, context) {
  try {
    const session = await getServerSession(authOptions);
    if (!session?.user?.id) {
      return NextResponse.json(
        { success: false, message: "Unauthorized" },
        { status: 401 }
      );
    }

    const { id } = await context.params;
    if (!mongoose.Types.ObjectId.isValid(id)) {
      return NextResponse.json(
        { success: false, message: "Invalid ID" },
        { status: 400 }
      );
    }

    await connectDB();
    const item = await Item.findById(id);
    if (!item) {
      return NextResponse.json(
        { success: false, message: "Item nahi mila" },
        { status: 404 }
      );
    }

    if (!canAccessItem(item, session)) {
      return NextResponse.json(
        {
          success: false,
          message: "Forbidden: Sirf owner ya admin delete kar sakta hai",
        },
        { status: 403 }
      );
    }

    await Item.findByIdAndDelete(id);

    return NextResponse.json(
      { success: true, message: "Item delete ho gaya" },
      { status: 200 }
    );
  } catch (error) {
    return NextResponse.json(
      { success: false, message: error.message },
      { status: 500 }
    );
  }
}