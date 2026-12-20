import { NextResponse } from "next/server";
import { badRequest, isEmail } from "@/app/lib/guard";
import { sendEmail } from "@/app/lib/email";

// Public contact form. Messages go to CONTACT_EMAIL (or SUPERADMIN_MAIL) from .env.
export async function POST(req) {
    const data = await req.formData()
    const name = String(data.get('name') || '').trim().slice(0, 100)
    const email = String(data.get('email') || '').trim()
    const message = String(data.get('message') || '').trim().slice(0, 4000)
    if (!name || !isEmail(email) || !message) return badRequest('Please fill in your name, a valid email and a message.')

    const to = process.env.CONTACT_EMAIL || process.env.SUPERADMIN_MAIL || process.env.NODEMAILER_USER
    const sent = await sendEmail({
        to,
        subject: `New message from ${name}`,
        paragraphs: [`From: ${name} <${email}>`, ...message.split(/\n+/)],
    })
    return NextResponse.json({ message: sent ? 'done' : 'failed' }, { status: sent ? 200 : 502 })
}
