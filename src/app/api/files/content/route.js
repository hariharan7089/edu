import { NextResponse } from "next/server";
import { getDownloadURL, ref } from "firebase/storage";
import { db } from "@/firebase/firebase";
import libFiles from "@/app/models/libFiles";
import { guard, forbidden, badRequest } from "@/app/lib/guard";

const VOICES = ['H', 'A', 'F', 'J'];

// Streams a library PDF or a narration transcript from storage to the browser.
// Going through the server avoids the storage bucket's CORS block, and checks
// that the caller may see this file (own school or shared; students: own grade).
export async function GET(req) {
    const { user, error } = await guard(req);
    if (error) return error;

    const { searchParams } = new URL(req.url);
    const id = searchParams.get('id') || '';
    const kind = searchParams.get('kind');
    const voice = searchParams.get('voice') || 'H';
    if (!/^[0-9a-f-]{36}$/i.test(id) || !['pdf', 'transcript'].includes(kind) || !VOICES.includes(voice)) return badRequest();

    const file = await libFiles.findOne({ file_id: id }).select('file_school file_grade').lean();
    if (!file) return NextResponse.json({ message: "File not found." }, { status: 404 });
    if (user.role !== 'superadmin') {
        if (![user.school, 'default'].includes(file.file_school)) return forbidden();
        if (user.role === 'student' && Number(user.standard) !== Number(file.file_grade)) return forbidden();
    }

    try {
        const path = kind === 'pdf' ? `files/${id}` : `transcript/${id}${voice}`;
        const url = await getDownloadURL(ref(db, path));
        const res = await fetch(url);
        if (!res.ok) throw new Error(`storage ${res.status}`);
        if (kind === 'pdf') {
            return new NextResponse(res.body, {
                status: 200,
                headers: { 'Content-Type': 'application/pdf', 'Cache-Control': 'private, max-age=300' },
            });
        }
        // Only the timed words are needed by the reader
        const data = await res.json();
        const words = Array.isArray(data?.words) ? data.words.map(({ text, start, end }) => ({ text, start, end })) : [];
        return NextResponse.json({ words }, { headers: { 'Cache-Control': 'private, max-age=300' } });
    } catch (err) {
        // object-not-found: narration not made yet for this voice
        const missing = err?.code === 'storage/object-not-found';
        if (!missing) console.log('file content error:', err?.code || err?.message);
        return NextResponse.json({ message: missing ? "Not ready yet." : "Couldn't load the file." }, { status: missing ? 404 : 502 });
    }
}
