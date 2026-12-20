import User from "../../models/user";
import OrganizerRequest from "../../models/OrganizerRequest";
import { NextResponse } from "next/server";
import { connectMongoBD } from "@/app/lib/mongodb";
import School from "@/app/models/AddOrganisation";
import { guard, badRequest, isEmail } from "@/app/lib/guard";

const exactName = (s) => new RegExp(`^${s.replace(/[.*+?^${}()|[\]\\]/g, '\\$&')}$`, 'i');

// Public: a school leader asks to register a new school.
export async function POST(req) {
    try {
        const body = await req.json();
        const name = String(body.name || '').trim();
        const email = String(body.email || '').trim();
        const schoolname = String(body.schoolname || '').trim();
        const role = String(body.role || '').trim().slice(0, 100);
        const description = String(body.description || '').slice(0, 2000);
        if (!name || name.length > 100 || !isEmail(email) || !schoolname || schoolname.length > 150 || !role) {
            return badRequest('Please fill in all the required fields.');
        }
        await connectMongoBD()
        if (await School.exists({ schoolname: exactName(schoolname) }) || await User.exists({ school: exactName(schoolname) })) {
            return badRequest("A school with this name is already registered.");
        }
        if (await OrganizerRequest.exists({ email })) return badRequest("A request with this email is already waiting for approval.");
        if (await OrganizerRequest.exists({ schoolname: exactName(schoolname) })) return badRequest("A request for this school is already waiting for approval.");
        if (await User.exists({ email })) return badRequest("An account with this email already exists.");

        await OrganizerRequest.create({ name, email, schoolname, role, description });
        return NextResponse.json({ message: "Organizer request created successfully" }, { status: 201 });
    } catch (error) {
        console.log(error);
        return NextResponse.json({ message: "Something went wrong. Please try again." }, { status: 500 });
    }
}

// Pending school requests (superadmin only).
export async function PUT(req) {
    const { error } = await guard(req, ['superadmin']);
    if (error) return error;
    try {
        const requests = await OrganizerRequest.find()
        return NextResponse.json(requests, { status: 200 });
    } catch (err) {
        console.log(err);
        return NextResponse.json({}, { status: 500 });
    }
}
