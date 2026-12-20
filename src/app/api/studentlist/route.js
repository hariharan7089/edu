import User from "@/app/models/user";
import { NextResponse } from "next/server";
import { guard } from "@/app/lib/guard";

// Students and teachers of the caller's school, for the School information summary.
// Only the fields the summary needs are returned (never the password hash).
export async function PUT(req) {
    const { user, error } = await guard(req, ['admin', 'teacher']);
    if (error) return error;
    const datalist = await User.find({ school: user.school, role: { $in: ['student', 'teacher'] } }).select('name role standard')
    return NextResponse.json(datalist, { status: 200 })
}
