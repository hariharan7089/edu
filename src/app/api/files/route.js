import { NextResponse } from 'next/server'
import libFiles from '@/app/models/libFiles'
import { guard, badRequest } from '@/app/lib/guard'

// Files the caller may see: their school's files plus shared ("default") ones.
// Students only ever get their own grade; the superadmin can look at any school.
export async function GET(req) {
  const { user, error } = await guard(req);
  if (error) return error;
  try {
    const { searchParams } = new URL(req.url)
    const school = user.role === 'superadmin' ? (searchParams.get('school') || 'default') : user.school
    const grade = user.role === 'student' ? Number(user.standard) : (Number(searchParams.get('grade')) || 1)

    const data = await libFiles.find({ file_school: { $in: [school, "default"] }, file_grade: grade })
    if (data.length > 0) {
      const fileData = data.map(({ file_name, file_size, file_date, file_id, file_status, file_url, trans_url, audio_url }) => ({
        fname: file_name,
        fsize: file_size,
        fdate: file_date,
        fid: file_id,
        furl: file_url,
        fstatus: file_status,
        aurl: audio_url,
        turl: trans_url,
      }));
      return NextResponse.json(fileData);
    }
    return NextResponse.json({ message: "there is no files" })
  } catch (e) {
    return NextResponse.json({ message: "connection with db throws a error" })
  }
}

// Record an uploaded file (superadmin only, as in the library screen).
export async function POST(req) {
  const { error } = await guard(req, ['superadmin']);
  if (error) return error;
  try {
    const { fname, fsize, _fid, fgrade, furl } = await req.json()
    const grade = Number(fgrade)
    const bucket = process.env.NEXT_PUBLIC_FIREBASE_STORAGE_BUCKET
    if (!fname || !_fid || !Number.isInteger(grade) || grade < 1 || grade > 12) return badRequest()
    if (typeof furl !== 'string' || !furl.startsWith('https://firebasestorage.googleapis.com/') || (bucket && !furl.includes(bucket))) {
      return badRequest('The file link is not from this app’s storage.')
    }
    await libFiles.create({ file_name: String(fname).slice(0, 200), file_id: String(_fid), file_size: Number(fsize) || 0, file_date: new Date(), file_grade: grade, file_school: 'default', file_url: furl })
    return NextResponse.json({ post: 'ok' })
  } catch (err) {
    return NextResponse.json({ message: 'internal server error' }, { status: 500 })
  }
}

// Delete a file record (superadmin only).
export async function DELETE(req) {
  const { error } = await guard(req, ['superadmin']);
  if (error) return error;
  try {
    const { id } = await req.json();
    if (!id) return NextResponse.json({ message: "file not found" }, { status: 404 })
    await libFiles.deleteOne({ file_id: String(id) })
    return NextResponse.json({ message: "deleted successfully" }, { status: 200 })
  } catch (e) {
    return NextResponse.json({ message: "connection with db throws a error" }, { status: 500 })
  }
}

// Rename a file (superadmin only).
export async function PUT(req) {
  const { error } = await guard(req, ['superadmin']);
  if (error) return error;
  try {
    const { id, name } = await req.json()
    if (!id || !name) return NextResponse.json({ message: "file not found" }, { status: 404 })
    await libFiles.updateOne({ file_id: String(id) }, { file_name: String(name).slice(0, 200) + ".pdf" })
    return NextResponse.json({ message: "Updated successfully" }, { status: 200 })
  } catch (e) {
    return NextResponse.json({ message: "connection with db throws a error" }, { status: 500 })
  }
}
