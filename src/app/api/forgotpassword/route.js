import User from "@/app/models/user";
import { NextResponse } from "next/server";
import bcrypt from 'bcryptjs'
import { connectMongoBD } from "@/app/lib/mongodb";
import PasswordReset from "@/app/models/PasswordReset";
import { badRequest, isEmail } from "@/app/lib/guard";
import { sendEmail, siteUrl } from "@/app/lib/email";

const MAX_ATTEMPTS = 5;

async function checkCode(email, code) {
    const record = await PasswordReset.findOne({ email });
    if (!record || record.expiresAt < new Date()) return { ok: false, message: 'This code has expired. Ask for a new one.' };
    if (record.attempts >= MAX_ATTEMPTS) {
        await PasswordReset.deleteOne({ email });
        return { ok: false, message: 'Too many wrong tries. Ask for a new code.' };
    }
    const ok = /^\d{4}$/.test(String(code)) && await bcrypt.compare(String(code), record.codeHash);
    if (!ok) {
        await PasswordReset.updateOne({ email }, { $inc: { attempts: 1 } });
        return { ok: false, message: "That code isn't right. Check your email and try again." };
    }
    return { ok: true };
}

// Step 2 (no password): check the emailed code. Step 3 (with password): check it again and set the new password.
export async function POST(req) {
    const { email, code, password } = await req.json()
    if (!isEmail(email)) return badRequest();
    await connectMongoBD();
    const cleanEmail = email.trim();

    const result = await checkCode(cleanEmail, code);
    if (!result.ok) return NextResponse.json({ message: result.message }, { status: 400 });
    if (password === undefined) return NextResponse.json({ message: 'Code accepted.' }, { status: 200 });

    if (typeof password !== 'string' || password.length < 6) return badRequest('Use at least 6 characters for your new password.');
    const user = await User.findOneAndUpdate({ email: cleanEmail }, { password: await bcrypt.hash(password, 10) }).select('name email');
    await PasswordReset.deleteOne({ email: cleanEmail });
    if (user) {
        await sendEmail({
            to: user.email,
            subject: 'Your password was reset',
            greeting: `Hello ${user.name},`,
            paragraphs: ['Your password was just reset. You can sign in with the new one.'],
            button: { href: `${siteUrl()}/signin`, label: 'Sign in' },
            footnote: "If you didn't do this, contact your school straight away.",
        });
    }
    return NextResponse.json({ message: 'Password reset.' }, { status: 200 })
}
