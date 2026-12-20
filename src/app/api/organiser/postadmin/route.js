import { NextResponse } from "next/server";
import User from "@/app/models/user";
import bcrypt from 'bcryptjs'
import School from "@/app/models/AddOrganisation";
import { guard, badRequest, isEmail, tempPassword } from "@/app/lib/guard";
import { welcomeEmail } from "@/app/lib/email";

// Superadmin creates a school and its admin account by hand.
export async function POST(req) {
    const { error } = await guard(req, ['superadmin']);
    if (error) return error;
    try {
        const body = await req.json();
        const name = String(body.name || '').trim();
        const email = String(body.email || '').trim();
        const school = String(body.school || '').trim();
        const about = String(body.about || '').trim();
        if (!name || !isEmail(email) || !school) return badRequest();
        if (await School.exists({ schoolname: school })) return NextResponse.json({ message: "School already exists" }, { status: 400 });
        if (await User.exists({ email })) return NextResponse.json({ message: "An account with that email already exists." }, { status: 400 });

        const password = tempPassword();
        await User.create({ name, email, password: await bcrypt.hash(password, 10), role: 'admin', school, about });
        await School.create({ schoolname: school, organiseremail: email, organisertype: about || 'Admin' })
        const emailed = await welcomeEmail({ to: email, name, school, password, role: 'admin' });
        return NextResponse.json({ message: "admin registered", tempPassword: password, emailed }, { status: 200 });
    } catch (err) {
        console.log(err);
        return NextResponse.json({ message: "Error occurred while registering admin" }, { status: 500 });
    }
}
