import { NextResponse } from "next/server";
import { getToken } from "next-auth/jwt";

// Pages that need a signed-in user. The token is verified here, not just looked for.
export async function middleware(req) {
    const path = req.nextUrl.pathname;
    const token = await getToken({ req, secret: process.env.NEXTAUTH_SECRET });

    if (path === "/signin") {
        return token ? NextResponse.redirect(new URL('/dashboard', req.nextUrl)) : NextResponse.next();
    }
    if (!token) {
        return NextResponse.redirect(new URL('/signin', req.nextUrl));
    }
    // The change-password link must be for the signed-in account
    const match = path.match(/^\/resetpassword\/([^/]+)/);
    if (match && match[1] !== token.acId) {
        return NextResponse.redirect(new URL('/dashboard', req.nextUrl));
    }
    return NextResponse.next();
}

export const config = { matcher: ["/signin", "/dashboard/:path*", "/reader/:path*", "/resetpassword/:path*"] }
