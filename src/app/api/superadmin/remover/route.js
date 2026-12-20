import School from "@/app/models/AddOrganisation";
import User from "@/app/models/user";
import { NextResponse } from "next/server";
import { guard, forbidden } from "@/app/lib/guard";

// Remove an account.
// Superadmin: anyone but superadmins (removing a school admin removes the whole school).
// School admin: students and teachers of their school. Teacher: students of their school.
export async function DELETE(req) {
    const { user, error } = await guard(req, ['superadmin', 'admin', 'teacher']);
    if (error) return error;
    try {
        const { id } = await req.json();
        const target = await User.findById(id).select('role school');
        if (!target) return NextResponse.json({ status: 'account already removed' }, { status: 404 });
        if (target.role === 'superadmin' || String(target._id) === String(user._id)) return forbidden();

        if (user.role !== 'superadmin') {
            const allowed = target.school === user.school &&
                (target.role === 'student' || (user.role === 'admin' && target.role === 'teacher'));
            if (!allowed) return forbidden();
        }

        if (target.role === 'admin') {
            await User.deleteMany({ school: target.school })
            await School.deleteMany({ schoolname: target.school })
            return NextResponse.json({ status: 'school removed' }, { status: 201 })
        }
        await User.findByIdAndDelete(id)
        return NextResponse.json({ status: 'account removed' }, { status: 201 })
    } catch (err) {
        console.log(err);
        return NextResponse.json({ status: "Couldn't remove the account." }, { status: 500 })
    }
}
