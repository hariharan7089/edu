import { NextResponse } from "next/server";
import { guard } from "@/app/lib/guard";
import { sendEmail, siteUrl } from "@/app/lib/email";

// Email the signed-in user a link to the change-password page.
export async function POST(req) {
    const { user, error } = await guard(req);
    if (error) return error;
    const sent = await sendEmail({
        to: user.email,
        subject: 'Change your password',
        greeting: `Hello ${user.name},`,
        paragraphs: ['You asked to change your password. Use the button below; you will need your current password.'],
        button: { href: `${siteUrl()}/resetpassword/${user._id}`, label: 'Change password' },
        footnote: "If you didn't ask for this, you can ignore this email. Your password stays the same.",
    });
    return NextResponse.json(sent ? { message: 'sent' } : { error: 'Email could not be sent' }, { status: sent ? 200 : 502 });
}
