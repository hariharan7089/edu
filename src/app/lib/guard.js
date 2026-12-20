import { getToken } from "next-auth/jwt";
import { getServerSession } from "next-auth";
import { NextResponse } from "next/server";
import { connectMongoBD } from "@/app/lib/mongodb";
import User from "@/app/models/user";
import { authOptions } from "@/app/lib/auth";

/**
 * Who is calling: the signed-in user, read fresh from the database
 * (so a deleted account or a changed role takes effect at once). Null if not signed in.
 */
export async function currentUser(req) {
    const token = req
        ? await getToken({ req, secret: process.env.NEXTAUTH_SECRET })
        : (await getServerSession(authOptions))?.user;
    const id = token?.acId;
    if (!id) return null;
    await connectMongoBD();
    return User.findById(id).select('-password').lean();
}

/**
 * Require a signed-in user, optionally with one of `roles`.
 * Usage:  const { user, error } = await guard(req, ['admin']); if (error) return error;
 */
export async function guard(req, roles) {
    const user = await currentUser(req);
    if (!user) {
        return { error: NextResponse.json({ message: "Please sign in." }, { status: 401 }) };
    }
    if (roles && !roles.includes(user.role)) {
        return { error: NextResponse.json({ message: "You don't have permission to do that." }, { status: 403 }) };
    }
    return { user };
}

export const forbidden = (message = "You don't have permission to do that.") =>
    NextResponse.json({ message }, { status: 403 });

export const badRequest = (message = "Some details are missing or invalid.") =>
    NextResponse.json({ message }, { status: 400 });

/** Escape text placed inside email HTML. */
export const esc = (value) =>
    String(value ?? '').replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));

export const isEmail = (value) => typeof value === 'string' && /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(value.trim()) && value.length <= 254;

/** Random readable temporary password, e.g. for newly approved accounts. */
export function tempPassword() {
    const bytes = require('crypto').randomBytes(9).toString('base64url');
    return `Tmp-${bytes}`;
}
