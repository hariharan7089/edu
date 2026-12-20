import User from "@/app/models/user";
import { NextResponse } from "next/server";
import { guard } from "@/app/lib/guard";

// Members of the caller's own school. Teachers see students; admins see students and teachers.
export async function PUT(req) {
    const { user, error } = await guard(req, ['admin', 'teacher']);
    if (error) return error;
    const { standard } = await req.json();
    // "all" (or nothing) means every grade in the school
    const gradeFilter = standard && standard !== 'all' ? { standard: Number(standard) } : {};
    const roles = user.role === 'teacher' ? ['student'] : ['student', 'teacher'];
    const datalist = await User.find({ ...gradeFilter, school: user.school, role: { $in: roles } }).select('-password')
    return NextResponse.json(datalist, { status: 200 })
}
