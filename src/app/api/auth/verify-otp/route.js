import { NextResponse } from "next/server";
import { connectDB } from "@/app/lib/mongodb";
import Otp from "@/app/models/Otp";
import User from "@/app/models/User";

export async function POST(request) {
  try {
    await connectDB();

    const { email, code } = await request.json();
    const cleanEmail = email?.toLowerCase().trim();
    const cleanCode = code?.toString().trim();

    if (!cleanEmail || !cleanCode) {
      return NextResponse.json(
        { success: false, message: "Email aur OTP code dono zaroori hain" },
        { status: 400 }
      );
    }

    const otpRecord = await Otp.findOne({
      email: cleanEmail,
      code: cleanCode,
      expiresAt: { $gt: new Date() },
    });

    if (!otpRecord) {
      return NextResponse.json(
        { success: false, message: "OTP galat hai ya expire ho chuka hai" },
        { status: 400 }
      );
    }

    await Otp.deleteMany({ email: cleanEmail });

    await User.findOneAndUpdate(
      { email: cleanEmail },
      { $set: { isVerified: true } }
    );

    return NextResponse.json(
      { success: true, message: "Email OTP verify ho gaya!" },
      { status: 200 }
    );
  } catch (error) {
    return NextResponse.json(
      { success: false, message: error.message || "OTP verify nahi ho saka" },
      { status: 500 }
    );
  }
}