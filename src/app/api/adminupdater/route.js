import { NextResponse } from "next/server";
import User from "@/app/models/user";
import { guard, forbidden, badRequest, isEmail } from "@/app/lib/guard";

// Edit a member's name, email and grade. Admins: students and teachers of their school; teachers: students.
export async function PUT(req) {
  const { user, error } = await guard(req, ['admin', 'teacher', 'superadmin']);
  if (error) return error;
  try {
    const data = await req.formData();
    const id = String(data.get('id') || '')
    const name = String(data.get('name') || '').trim()
    const email = String(data.get('email') || '').trim()
    const standard = Number(data.get('grade'))

    const target = await User.findById(id).select('role school email');
    if (!target) return NextResponse.json({ message: "Member not found." }, { status: 404 });
    const editable = user.role === 'superadmin'
      ? target.role !== 'superadmin'
      : target.school === user.school && (target.role === 'student' || (user.role === 'admin' && target.role === 'teacher'));
    if (!editable) return forbidden();

    if (!name || name.length > 100 || !isEmail(email)) return badRequest();
    const update = { name, email };
    if (target.role === 'student' || target.role === 'teacher') {
      if (!Number.isInteger(standard) || standard < 1 || standard > 12) return badRequest('Grade must be between 1 and 12.');
      update.standard = standard;
    }
    if (email !== target.email && await User.exists({ email })) {
      return NextResponse.json({ message: "Another account already uses that email." }, { status: 409 });
    }
    await User.findByIdAndUpdate(id, update);
    return NextResponse.json({ message: "Member updated." }, { status: 200 });
  } catch (err) {
    console.log(err);
    return NextResponse.json({ message: "Couldn't update the member." }, { status: 500 });
  }
}
