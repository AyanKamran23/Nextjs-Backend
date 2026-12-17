import NextAuth from "next-auth";
import CredentialsProvider from "next-auth/providers/credentials";
import bcrypt from "bcryptjs";
import { connectDB } from "@/app/lib/mongodb";
import User from "@/app/models/User";

async function verifyUserCredentials(credentials) {
    await connectDB();

    const email = credentials?.email?.toLowerCase().trim();
    const password = credentials?.password;
    const adminMode = credentials?.adminMode === "true";
    const adminKey = credentials?.adminKey;

    if (!email || !password) return null;

    const user = await User.findOne({ email }).select("+password");
    if (!user || !user.password) return null;

    const isMatch = await bcrypt.compare(password, user.password);
    if (!isMatch) return null;

    if (!user.isVerified) return null;

    let nextRole = user.role || "user";

    if (adminMode) {
        if (!adminKey || adminKey !== process.env.ADMIN_SECRET) {
            return null;
        } else {

            nextRole = "admin";
        }
        if (user.role !== "admin") {
            user.role = "admin";
            await user.save();
        }
    } else {
        if (user.role !== "user") {
            user.role = "user";
            await user.save();
        }
        nextRole = "user";
    }

    return {
        id: user._id.toString(),
        name: user.name,
        email: user.email,
        role: nextRole,


    };
}

export const authOptions = {
    providers: [
        CredentialsProvider({
            name: "Credentials",
            credentials: {
                email: { label: "Email", type: "email" },
                password: { label: "Password", type: "password" },
                adminMode: { label: "Admin Mode", type: "text" },
                adminKey: { label: "Admin Key", type: "password" },
            },
            async authorize(credentials) {
                return await verifyUserCredentials(credentials);
            },
        }),
    ],
    session: {
        strategy: "jwt",
    },
    callbacks: {
        async jwt({ token, user }) {
            if (user) {
                token.id = user.id;
                token.role = user.role || "user";
            }
            return token;
        },
        async session({ session, token }) {
            if (session?.user) {
                session.user.id = token.id;
                session.user.role = token.role || "user";
            }
            return session;
        },
    },
    pages: {
        signIn: "/login",
    },
    secret: process.env.NEXTAUTH_SECRET,
};

const handler = NextAuth(authOptions);
export { handler as GET, handler as POST };