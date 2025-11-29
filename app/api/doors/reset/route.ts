import { NextResponse } from 'next/server';
import { saveDoors } from '@/lib/doorService';
import { generateDoors } from '@/lib/doorsConfig';

export async function POST() {
    try {
        const defaultDoors = generateDoors();
        saveDoors(defaultDoors);
        return NextResponse.json(defaultDoors);
    } catch (error) {
        return NextResponse.json({ success: false, error: 'Failed to reset' }, { status: 500 });
    }
}
