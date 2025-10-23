import { NextResponse } from "next/server";
export const runtime = "edge";

export async function POST(req: Request) {
    const form = await req.formData();
    const file = form.get("file") as File | null;
    if (!file) {
        return NextResponse.json({ error: "No file provided" }, { status: 400 });
    }

    // Instead of writing to local public folder (bad in prod), upload to object storage (e.g.,
    // Vercel Blob, S3) and return URL.
    // Example: Vercel Blob SDK or S3 Presigned URL. For demo we simulate:
    const url = `https://your-storage.example.com/${file.name}`;
    return NextResponse.json({ url, name: file.name });
}
