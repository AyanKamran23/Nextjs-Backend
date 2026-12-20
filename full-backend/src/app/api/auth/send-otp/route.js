import { NextResponse } from "next/server";
import nodemailer from "nodemailer";
import { connectDB } from "@/app/lib/mongodb";
import Otp from "@/app/models/Otp";

export async function POST(request) {
  try {
    await connectDB();

    const { email } = await request.json();
    const cleanEmail = email?.toLowerCase().trim();

    if (!cleanEmail) {
      return NextResponse.json(
        { success: false, message: "Email zaroori hai" },
        { status: 400 }
      );
    }

    const code = Math.floor(100000 + Math.random() * 900000).toString();
    const expiresAt = new Date(Date.now() + 5 * 60 * 1000);

    await Otp.deleteMany({ email: cleanEmail });
    await Otp.create({
      email: cleanEmail,
      code,
      expiresAt,
    });

    const transporter = nodemailer.createTransport({
      service: "gmail",
      auth: {
        user: process.env.GMAIL_USER,
        pass: process.env.GMAIL_APP_PASSWORD,
      },
    });

    await transporter.sendMail({
      from: `"Auth App" <${process.env.GMAIL_USER}>`,
      to: cleanEmail,
      subject: "Your Verification OTP Code",
      text: `Aapka 6-digit OTP code hai: ${code}. Yeh 5 minutes tak valid hai.`,
      html: `<p>Aapka 6-digit OTP code hai: <strong>${code}</strong></p><p>Yeh 5 minutes tak valid hai.</p>`,
    });

    return NextResponse.json(
      { success: true, message: "OTP aapke Gmail par bhej diya gaya hai" },
      { status: 200 }
    );
  } catch (error) {
    console.error("OTP bhejne mein error:", error);
    return NextResponse.json(
      { success: false, message: error.message || "OTP send nahi ho saka" },
      { status: 500 }
    );
  }
}