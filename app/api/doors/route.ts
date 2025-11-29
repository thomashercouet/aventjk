import { NextResponse } from 'next/server';
import { getDoors, saveDoors } from '@/lib/doorService';
import { DoorConfig } from '@/lib/doorsConfig';

export async function GET() {
    const doors = getDoors();
    return NextResponse.json(doors);
}

export async function POST(request: Request) {
    try {
        const doors: DoorConfig[] = await request.json();
        saveDoors(doors);
        return NextResponse.json({ success: true });
    } catch (error) {
        return NextResponse.json({ success: false, error: 'Failed to save' }, { status: 500 });
    }
}
