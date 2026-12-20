import MemberRequest from "@/app/models/MemberRequest";
import User from "@/app/models/user";
import { NextResponse } from "next/server";
import bcrypt from "bcryptjs";
import { guard, forbidden, tempPassword } from "@/app/lib/guard";
import { sendEmail, siteUrl, codeBox } from "@/app/lib/email";

// Approve (event 1) or decline (event 0) a member request for the caller's own school.
export async function POST(req) {
  const { user, error } = await guard(req, ['admin', 'teacher']);
  if (error) return error;
  try {
    const { accid, event } = await req.json();
    const request = await MemberRequest.findById(accid);
    if (!request) return NextResponse.json({ message: "Request not found." }, { status: 404 });
    if (request.schoolname !== user.school) return forbidden();
    if (user.role === 'teacher' && request.role !== 'student') return forbidden('Teachers can only handle student requests.');

    if (event === 0) {
      await MemberRequest.findByIdAndDelete(accid);
      await sendEmail({
        to: request.email,
        subject: 'Your request was not approved',
        greeting: `Hello ${request.name},`,
        paragraphs: [`Your request to join ${request.schoolname} was not approved. If you think this is a mistake, please contact your school.`],
      });
      return NextResponse.json({ message: "Member request declined" });
    }

    if (event === 1) {
      if (await User.exists({ email: request.email })) {
        await MemberRequest.findByIdAndDelete(accid);
        return NextResponse.json({ message: "An account with this email already exists." }, { status: 409 });
      }
      const password = tempPassword();
      await User.create({
        name: request.name,
        email: request.email,
        password: await bcrypt.hash(password, 10),
        school: request.schoolname,
        standard: request.grade,
        role: request.role,
      });
      await MemberRequest.findByIdAndDelete(accid);
      const sent = await sendEmail({
        to: request.email,
        subject: 'Your account is ready',
        greeting: `Hello ${request.name},`,
        paragraphs: [
          `Your request to join ${request.schoolname} was approved. Sign in with this email and the temporary password below:`,
          codeBox(password),
          'Please change it after you sign in: open Account information and choose Change password.',
        ],
        button: { href: `${siteUrl()}/signin`, label: 'Sign in' },
        footnote: 'Keep this password private. Never share it with anyone.',
      });
      return NextResponse.json({ message: sent ? "Member approved" : "Member approved, but the welcome email could not be sent." });
    }
    return NextResponse.json({ message: "Invalid event value" }, { status: 400 });
  } catch (err) {
    console.error("member request event:", err);
    return NextResponse.json({ message: "Internal server error" }, { status: 500 });
  }
}
