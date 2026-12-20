import School from "@/app/models/AddOrganisation";
import { NextResponse } from "next/server";
import { guard } from "@/app/lib/guard";

// 200 if a school with this name exists, 400 if not (superadmin only).
export async function POST(req) {
    const { error } = await guard(req, ['superadmin']);
    if (error) return error;
    const { school } = await req.json();
    const exist = await School.exists({ schoolname: String(school || '') })
    return NextResponse.json({}, { status: exist ? 200 : 400 })
}
