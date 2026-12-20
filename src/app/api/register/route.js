import { NextResponse } from "next/server";
import User from "@/app/models/user";
import bcrypt from 'bcryptjs'
import School from "@/app/models/AddOrganisation";
import { guard, forbidden, badRequest, isEmail, tempPassword } from "@/app/lib/guard";
import { welcomeEmail } from "@/app/lib/email";


// Add a member by hand (no password is sent: the server makes one). Admins add students/teachers to their school; teachers add students.
export async function POST(req) {
  const { user, error } = await guard(req, ['admin', 'teacher', 'superadmin']);
  if (error) return error;
  try {
    const body = await req.json();
    const name = String(body.name || '').trim();
    const email = String(body.email || '').trim();
    const role = body.role;
    const standard = Number(body.standard);

    const allowedRoles = user.role === 'teacher' ? ['student'] : ['student', 'teacher'];
    if (!allowedRoles.includes(role)) return forbidden(user.role === 'teacher' ? 'Teachers can only add students.' : undefined);
    // The school always comes from the signed-in account (superadmin may name one)
    const school = user.role === 'superadmin' ? String(body.school || '') : user.school;
    if (!school) return badRequest('Choose a school.');
    if (user.role === 'superadmin' && !(await School.exists({ schoolname: school }))) return badRequest('That school does not exist.');

    if (!name || name.length > 100 || !isEmail(email)) return badRequest();
    if (!Number.isInteger(standard) || standard < 1 || standard > 12) return badRequest('Grade must be between 1 and 12.');
    if (await User.exists({ email })) return NextResponse.json({ message: "An account with that email already exists." }, { status: 409 });

    // A random temporary password, emailed to the new member and shown once to whoever added them
    const password = tempPassword();
    await User.create({ name, email, password: await bcrypt.hash(password, 10), school, standard, role });
    const emailed = await welcomeEmail({ to: email, name, school, password, role });
    return NextResponse.json({ message: "user registered", tempPassword: password, emailed }, { status: 201 });
  } catch (err) {
    console.log(err);
    return NextResponse.json({ message: "Couldn't add the member." }, { status: 500 });
  }
}

// Superadmin edits an account (for a school admin this also renames the school).
export async function PUT(req) {
  const { error } = await guard(req, ['superadmin']);
  if (error) return error;
  try {
    const data = await req.formData();
    const id = String(data.get('id') || '')
    const name = String(data.get('name') || '').trim()
    const email = String(data.get('email') || '').trim()
    const school = String(data.get('school') || '').trim()

    const target = await User.findById(id).select('role school email');
    if (!target || target.role === 'superadmin') return NextResponse.json({ message: "Account not found." }, { status: 404 });
    if (!name || !isEmail(email) || !school) return badRequest();
    if (email !== target.email && await User.exists({ email })) {
      return NextResponse.json({ message: "Another account already uses that email." }, { status: 409 });
    }

    if (target.role === 'admin') {
      const oldschool = target.school;
      if (school !== oldschool && await School.exists({ schoolname: school })) return badRequest('A school with that name already exists.');
      await User.findByIdAndUpdate(id, { school, name, email })
      await User.updateMany({ school: oldschool }, { school });
      await School.updateMany({ schoolname: oldschool }, { schoolname: school, organiseremail: email });
      return NextResponse.json({ message: "Account updated." }, { status: 200 });
    }
    if (!(await School.exists({ schoolname: school }))) return badRequest('That school does not exist.');
    await User.findByIdAndUpdate(id, { name, email, school });
    return NextResponse.json({ message: "Account updated." }, { status: 200 });
  } catch (err) {
    console.log(err);
    return NextResponse.json({ message: "Couldn't update the account." }, { status: 500 });
  }
}
