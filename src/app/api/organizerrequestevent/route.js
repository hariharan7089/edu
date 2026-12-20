import User from "@/app/models/user";
import { NextResponse } from "next/server";
import bcrypt from 'bcryptjs'
import OrganizerRequest from "@/app/models/OrganizerRequest";
import School from "@/app/models/AddOrganisation";
import { guard, tempPassword } from "@/app/lib/guard";
import { sendEmail, siteUrl, codeBox } from "@/app/lib/email";

// Approve (event 1) or decline (event 0) a new-school request (superadmin only).
export async function POST(req) {
  const { error } = await guard(req, ['superadmin']);
  if (error) return error;
  try {
    const { accid, event } = await req.json();
    const request = await OrganizerRequest.findById(accid);
    if (!request) return NextResponse.json({ message: "Request not found." }, { status: 404 });

    if (event === 0) {
      await OrganizerRequest.findByIdAndDelete(accid);
      await sendEmail({
        to: request.email,
        subject: 'Your school registration was not approved',
        greeting: `Hello ${request.name},`,
        paragraphs: [`Your request to register ${request.schoolname} was not approved. If you have questions, reply to this email.`],
      });
      return NextResponse.json({ message: 'Request declined' });
    }

    if (event === 1) {
      if (await User.exists({ email: request.email })) {
        return NextResponse.json({ message: "An account with this email already exists." }, { status: 409 });
      }
      if (await School.exists({ schoolname: request.schoolname })) {
        return NextResponse.json({ message: "A school with this name already exists." }, { status: 409 });
      }
      const password = tempPassword();
      await User.create({ name: request.name, email: request.email, password: await bcrypt.hash(password, 10), school: request.schoolname, role: 'admin' });
      await School.create({ schoolname: request.schoolname, organiseremail: request.email, organisertype: request.role });
      await OrganizerRequest.findByIdAndDelete(accid);
      const sent = await sendEmail({
        to: request.email,
        subject: 'Your school is approved',
        greeting: `Hello ${request.name},`,
        paragraphs: [
          `${request.schoolname} is now set up, and you are its school admin. Sign in with this email and the temporary password below:`,
          codeBox(password),
          'Please change it after you sign in: open Account information and choose Change password. Then add your teachers and students.',
        ],
        button: { href: `${siteUrl()}/signin`, label: 'Sign in' },
        footnote: 'Keep this password private. Never share it with anyone.',
      });
      return NextResponse.json({ message: sent ? 'School approved' : 'School approved, but the welcome email could not be sent.' });
    }
    return NextResponse.json({ message: 'Invalid event value' }, { status: 400 });
  } catch (err) {
    console.error('organizer request event:', err);
    return NextResponse.json({ message: 'Internal server error' }, { status: 500 });
  }
}
