import User from "@/app/models/user";
import { NextResponse } from "next/server";
import { guard } from "@/app/lib/guard";

// Every account except superadmins (superadmin only).
export async function PUT(req) {
    const { error } = await guard(req, ['superadmin']);
    if (error) return error;
    const datalist = await User.find({ role: { $nin: ['superadmin'] } }).select('-password')
    return NextResponse.json(datalist, { status: 200 })
}
