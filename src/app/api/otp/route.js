import { NextResponse } from "next/server";
import crypto from "crypto";
import bcrypt from "bcryptjs";
import { connectMongoBD } from "@/app/lib/mongodb";
import User from "@/app/models/user";
import PasswordReset from "@/app/models/PasswordReset";
import { badRequest, isEmail } from "@/app/lib/guard";
import { sendEmail, codeBox } from "@/app/lib/email";

const CODE_TTL_MIN = 10;
const RESEND_AFTER_SEC = 30;

// Email a 4-digit password-reset code. The code is never returned to the browser.
export async function POST(req) {
    const { email } = await req.json();
    if (!isEmail(email)) return badRequest('Please enter a valid email.');
    await connectMongoBD();

    const user = await User.findOne({ email: email.trim() }).select('name email');
    // Same answer whether or not the account exists
    const generic = NextResponse.json({ message: "If that account exists, a code is on its way." }, { status: 200 });
    if (!user) return generic;

    const existing = await PasswordReset.findOne({ email: user.email });
    if (existing && Date.now() - new Date(existing.updatedAt).getTime() < RESEND_AFTER_SEC * 1000) {
        return NextResponse.json({ message: `Please wait ${RESEND_AFTER_SEC} seconds before asking for a new code.` }, { status: 429 });
    }

    const code = String(crypto.randomInt(0, 10000)).padStart(4, '0');
    await PasswordReset.findOneAndUpdate(
        { email: user.email },
        { codeHash: await bcrypt.hash(code, 10), attempts: 0, expiresAt: new Date(Date.now() + CODE_TTL_MIN * 60 * 1000) },
        { upsert: true }
    );
    const sent = await sendEmail({
        to: user.email,
        subject: 'Your password reset code',
        greeting: `Hello ${user.name},`,
        paragraphs: ['Use this code to reset your password:', codeBox(code), `It expires in ${CODE_TTL_MIN} minutes.`],
        footnote: "If you didn't ask to reset your password, ignore this email. Your password stays the same.",
    });
    if (!sent) return NextResponse.json({ message: "We couldn't send the email. Please try again later." }, { status: 502 });
    return generic;
}
