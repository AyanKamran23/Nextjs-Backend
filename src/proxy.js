import { NextResponse } from "next/server";
import { getToken } from "next-auth/jwt";

export async function proxy(req) {
    const { pathname } = req.nextUrl;

    const token = await getToken({
        req,
        secret: process.env.NEXTAUTH_SECRET,
    });

    const isDashboard = pathname.startsWith("/dashboard");
    const isLoginPage = pathname.startsWith("/login");

    if (isDashboard && !token) {
        return NextResponse.redirect(new URL("/login", req.url))
    }

    if (isLoginPage && token) {
        return NextResponse.redirect(new URL("/dashboard", req.url))
    }
    return NextResponse.next();    
}

export const config = {
    matcher: ["/dashboard/:path*", "/login"],
}