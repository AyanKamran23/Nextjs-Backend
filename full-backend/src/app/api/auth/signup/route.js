import { NextResponse } from "next/server";
import bcrypt from "bcryptjs"
import { connectDB } from "@/app/lib/mongodb";
import User from "@/app/models/User";


export async function POST(request) {
    try {
        await connectDB();

        const { name, email, password } = await request.json();
        if (!name || !email || !password || password.length < 6) {
            return NextResponse.json(
                { success: false, message: " name, email and password must be greater than 6 are allowed! " },
                { status: 400 }
            );
        }

        const cleanEmail = email.toLowerCase().trim();
        const ExcistingEmail = await User.findOne({ email: cleanEmail });

        if (ExcistingEmail) {
            return NextResponse.json(
                { success: false, message: "The account was already created with these email! " },
                    { status: 409 }
            );
        }

        const hashedPassword = await bcrypt.hash(password, 10);

        const newUser = await User.create({
            name: name.trim(),
            email: cleanEmail,
            password: hashedPassword,
        });

        return NextResponse.json(
            {
                success: true, message: "Account is Created!",
                user: {
                    id: newUser._id.toString(),
                    name: newUser.name,
                    email: newUser.email,
                },
            },
            { status: 201 }
        );
    } catch (error) {
        return NextResponse.json(
            { success: true, message: error.message },
            { status: 500 }
        )
    }
}