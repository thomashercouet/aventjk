import { NextResponse } from 'next/server';
import { getGlobalState, updateDoorState, updateSimulation, resetAllDoors } from '@/lib/stateService';

export async function GET() {
    const state = getGlobalState();
    return NextResponse.json(state);
}

export async function POST(request: Request) {
    const body = await request.json();
    const { action, ...data } = body;

    let newState;

    switch (action) {
        case 'updateDoor':
            newState = updateDoorState(data.id, data.isOpen, data.theme);
            break;
        case 'updateSimulation':
            newState = updateSimulation(data.enabled, data.date);
            break;
        case 'resetDoors':
            newState = resetAllDoors();
            break;
        default:
            return NextResponse.json({ error: 'Invalid action' }, { status: 400 });
    }

    return NextResponse.json(newState);
}
