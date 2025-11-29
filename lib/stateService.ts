import { db } from './firebaseAdmin';

export interface GlobalState {
    doors: {
        day: Record<number, boolean>;
        night: Record<number, boolean>;
    };
    simulation: {
        enabled: boolean;
        date: string | null;
    };
}

const defaultState: GlobalState = {
    doors: { day: {}, night: {} },
    simulation: { enabled: false, date: null }
};

const DOC_REF = db.collection('global').doc('state');

export async function getGlobalState(): Promise<GlobalState> {
    try {
        const doc = await DOC_REF.get();
        if (!doc.exists) {
            await DOC_REF.set(defaultState);
            return defaultState;
        }
        const data = doc.data() as GlobalState;

        // Migration check
        if (!data.doors || !data.doors.day || !data.doors.night) {
            // Handle legacy data structure if any
            if (data.doors && !data.doors.day) {
                const newState = {
                    ...data,
                    doors: {
                        day: { ...data.doors } as unknown as Record<number, boolean>,
                        night: {}
                    }
                };
                await DOC_REF.set(newState);
                return newState;
            }
            return defaultState;
        }

        return data;
    } catch (error) {
        console.error('Error fetching global state:', error);
        return defaultState;
    }
}

export async function saveGlobalState(state: GlobalState): Promise<void> {
    await DOC_REF.set(state);
}

export async function updateDoorState(id: number, isOpen: boolean, theme: 'day' | 'night'): Promise<void> {
    const state = await getGlobalState();
    state.doors[theme][id] = isOpen;
    await saveGlobalState(state);
}

export async function updateSimulationState(enabled: boolean, date: string | null): Promise<void> {
    const state = await getGlobalState();
    state.simulation = { enabled, date };
    await saveGlobalState(state);
}

export async function resetAllDoors(): Promise<void> {
    const state = await getGlobalState();
    state.doors = { day: {}, night: {} };
    await saveGlobalState(state);
}
