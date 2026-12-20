import User from "@/app/models/user";
import { NextResponse } from "next/server";
import bcrypt from 'bcryptjs'
import { guard, badRequest } from "@/app/lib/guard";
import { sendEmail, siteUrl } from "@/app/lib/email";

// Change the signed-in user's password. The current password is checked here, on the server.
export async function PUT(req) {
    const { user, error } = await guard(req);
    if (error) return error;
    try {
        const { currentPassword, password } = await req.json()
        if (typeof password !== 'string' || password.length < 6) return badRequest('Use at least 6 characters for your new password.');
        const record = await User.findById(user._id).select('password');
        const ok = await bcrypt.compare(String(currentPassword || ''), record.password);
        if (!ok) return NextResponse.json({ message: 'Your current password is incorrect.' }, { status: 400 });

        await User.findByIdAndUpdate(user._id, { password: await bcrypt.hash(password, 10) });
        await sendEmail({
            to: user.email,
            subject: 'Your password was changed',
            greeting: `Hello ${user.name},`,
            paragraphs: ['Your password was just changed. You can sign in with the new one.'],
            button: { href: `${siteUrl()}/signin`, label: 'Sign in' },
            footnote: "If you didn't do this, reset your password straight away and contact your school.",
        });
        return NextResponse.json({ message: 'Password changed.' }, { status: 200 })
    } catch (err) {
        console.log(err);
        return NextResponse.json({ message: "Couldn't change the password." }, { status: 500 })
    }
}
