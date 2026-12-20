import { guard } from "@/app/lib/guard";
import { NextResponse } from 'next/server'
import { waitUntil } from '@vercel/functions';
import { processFile } from './worker';
import { connectMongoBD } from "@/app/lib/mongodb";
import { fileStatus } from "@/app/models/status";

// Narration is made after this request answers. On Vercel, waitUntil keeps the
// function running until it's done (up to maxDuration seconds).
export const maxDuration = 300;

export async function POST(req) {
    const { error: authError } = await guard(req, ["superadmin"]);
    if (authError) return authError;

    try {
        const { data } = await req.json()
        if (!/^[0-9a-f-]{36}$/i.test(String(data))) return NextResponse.json({ error: "bad file id" }, { status: 400 });
        await connectMongoBD()
        await fileStatus.create({ id: data })
        waitUntil(processFile(data))
        return NextResponse.json({ message: "success" }, { status: 200 });
    } catch (error) {
        return NextResponse.json({ error: "error" }, { status: 500 });
    }
}
