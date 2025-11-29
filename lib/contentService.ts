import { db } from './firebaseAdmin';

export interface DayContent {
    body?: string;
    signature?: string;
    mp3?: string;
    customEmoji?: string;
}

export interface ContentConfig {
    day: Record<number, DayContent>;
    night: Record<number, DayContent>;
}

const COLLECTION_NAME = 'content';

export async function getContent(): Promise<ContentConfig> {
    try {
        const daySnapshot = await db.collection(COLLECTION_NAME).doc('day').get();
        const nightSnapshot = await db.collection(COLLECTION_NAME).doc('night').get();

        return {
            day: daySnapshot.exists ? daySnapshot.data() as Record<number, DayContent> : {},
            night: nightSnapshot.exists ? nightSnapshot.data() as Record<number, DayContent> : {}
        };
    } catch (error) {
        console.error('Error fetching content:', error);
        return { day: {}, night: {} };
    }
}

export async function saveContent(content: ContentConfig): Promise<void> {
    const batch = db.batch();
    batch.set(db.collection(COLLECTION_NAME).doc('day'), content.day);
    batch.set(db.collection(COLLECTION_NAME).doc('night'), content.night);
    await batch.commit();
}
