import { NextResponse } from "next/server";
import { currentUser } from "@/app/lib/guard";

// The signed-in user's own details (never the password hash).
export async function POST(req) {
    const user = await currentUser(req);
    if (!user) return NextResponse.json({ user: null }, { status: 401 })
    return NextResponse.json({ user })
}
