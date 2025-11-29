import { NextRequest, NextResponse } from 'next/server';
import { storage } from '@/lib/firebaseAdmin';

export async function POST(request: NextRequest) {
    try {
        const data = await request.formData();
        const file: File | null = data.get('file') as unknown as File;

        if (!file) {
            return NextResponse.json({ success: false, error: 'No file uploaded' }, { status: 400 });
        }

        if (file.type !== 'audio/mpeg' && !file.name.endsWith('.mp3')) {
            return NextResponse.json({ success: false, error: 'Only MP3 files are allowed' }, { status: 400 });
        }

        const bytes = await file.arrayBuffer();
        const buffer = Buffer.from(bytes);
        const filename = `mp3/${file.name}`;

        const bucket = storage.bucket();
        const fileRef = bucket.file(filename);

        await fileRef.save(buffer, {
            metadata: {
                contentType: 'audio/mpeg',
            },
        });

        await fileRef.makePublic();
        const publicUrl = `https://storage.googleapis.com/${bucket.name}/${filename}`;

        // We return the filename (or relative path) that the frontend expects.
        // Since the frontend constructs the URL as `/mp3/${filename}`, we might need to adjust the frontend 
        // OR return the full URL here and update the frontend to use it.
        // For minimal frontend changes, let's assume we'll proxy or redirect, 
        // BUT actually, for Firebase, it's better to use the full URL.
        // Let's return the filename for now, but we'll need to update the frontend to handle external URLs 
        // or we just return the filename and the frontend continues to look in /mp3/ which won't work anymore.

        // WAIT: The frontend uses `src={'/mp3/${displayContent.mp3}'}`.
        // If we want to use Firebase Storage, we should store the FULL URL in the content.
        // So we should return the full URL here, and the admin page should save THAT as the "mp3" value.

        return NextResponse.json({ success: true, filename: publicUrl });
    } catch (error) {
        console.error('Upload error:', error);
        return NextResponse.json({ success: false, error: 'Upload failed' }, { status: 500 });
    }
}
