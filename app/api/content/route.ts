import { NextResponse } from 'next/server';
import { getContent, saveContent, ContentConfig } from '@/lib/contentService';

export async function GET() {
    const content = getContent();
    return NextResponse.json(content);
}

export async function POST(request: Request) {
    try {
        const content: ContentConfig = await request.json();
        saveContent(content);
        return NextResponse.json({ success: true });
    } catch (error) {
        return NextResponse.json({ success: false, error: 'Failed to save' }, { status: 500 });
    }
}
