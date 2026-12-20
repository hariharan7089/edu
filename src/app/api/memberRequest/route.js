import User from "../../models/user";
import MemberRequest from "../../models/MemberRequest";
import School from "@/app/models/AddOrganisation";
import { NextResponse } from "next/server";
import { connectMongoBD } from "@/app/lib/mongodb";
import { guard, badRequest, isEmail } from "@/app/lib/guard";

// Public: someone asks to join a registered school.
export async function POST(req) {
    try {
        const body = await req.json();
        const name = String(body.userName || '').trim();
        const email = String(body.email || '').trim();
        const schoolname = String(body.schoolName || '').trim();
        const role = body.role;
        const grade = Number(body.grade);
        const description = String(body.comment || '').slice(0, 1000);

        if (!name || name.length > 100 || !isEmail(email)) return badRequest('Please enter your name and a valid email.');
        if (!['student', 'teacher'].includes(role)) return badRequest('Choose student or teacher.');
        if (!Number.isInteger(grade) || grade < 1 || grade > 12) return badRequest('Choose a grade between 1 and 12.');

        await connectMongoBD()
        const school = await School.findOne({ schoolname: new RegExp(`^${schoolname.replace(/[.*+?^${}()|[\]\\]/g, '\\$&')}$`, 'i') }).select('schoolname');
        if (!school) return badRequest('Choose a registered school from the list.');
        if (await MemberRequest.exists({ email })) return badRequest('A request with this email is already waiting for approval.');
        if (await User.exists({ email })) return badRequest('An account with this email already exists.');

        await MemberRequest.create({ name, email, schoolname: school.schoolname, role, grade, description });
        return NextResponse.json({ message: "Member request created successfully" }, { status: 200 });
    } catch (error) {
        console.log(error);
        return NextResponse.json({ message: "Something went wrong. Please try again." }, { status: 500 });
    }
}

// Pending requests for the caller's school. Teachers see student requests only.
export async function PUT(req) {
    const { user, error } = await guard(req, ['admin', 'teacher']);
    if (error) return error;
    try {
        const { role } = await req.json();
        const filter = { schoolname: user.school };
        if (user.role === 'teacher') filter.role = 'student';
        else if (role === 'student' || role === 'teacher') filter.role = role;
        const requests = await MemberRequest.find(filter);
        if (requests.length > 0) return NextResponse.json(requests, { status: 200 });
        return NextResponse.json({ message: "No requests found" }, { status: 400 })
    } catch (err) {
        console.log(err);
        return NextResponse.json({ message: "Internal server error" }, { status: 500 });
    }
}
