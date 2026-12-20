import School from "@/app/models/AddOrganisation";
import { NextResponse } from "next/server";
import { guard } from "@/app/lib/guard";

// The caller's own school record.
export async function PUT(req) {
    const { user, error } = await guard(req, ['admin', 'teacher']);
    if (error) return error;
    const schoolInfo = await School.findOne({ schoolname: user.school });
    return NextResponse.json(schoolInfo, { status: 200 })
}
