import { db } from './firebaseAdmin';

export interface DoorConfig {
  id: number;
  day: number;
  width: number;
  height: number;
  left: number;
  top: number;
}

const COLLECTION_NAME = 'doors';

// Default doors generation logic (fallback if DB is empty)
const generateDoors = (): DoorConfig[] => {
  const doors: DoorConfig[] = [];
  const minSize = 8;
  const maxSize = 15;
  const padding = 2;
  const heightFactor = 16 / 9;

  for (let i = 1; i <= 24; i++) {
    let attempts = 0;
    let valid = false;
    let door: DoorConfig = { id: 0, day: 0, width: 0, height: 0, left: 0, top: 0 };

    while (!valid && attempts < 100) {
      const width = Math.random() * (maxSize - minSize) + minSize;
      const height = width * heightFactor;
      const left = Math.random() * (100 - width - padding * 2) + padding;
      const top = Math.random() * (100 - height - padding * 2) + padding;

      door = { id: i, day: i, width, height, left, top };

      valid = true;
      for (const other of doors) {
        if (
          left < other.left + other.width + padding &&
          left + width + padding > other.left &&
          top < other.top + other.height + padding &&
          top + height + padding > other.top
        ) {
          valid = false;
          break;
        }
      }
      attempts++;
    }
    doors.push(door);
  }
  return doors;
};

export async function getDoors(): Promise<DoorConfig[]> {
  try {
    const snapshot = await db.collection(COLLECTION_NAME).orderBy('id').get();
    if (snapshot.empty) {
      const defaults = generateDoors();
      await saveDoors(defaults);
      return defaults;
    }
    return snapshot.docs.map(doc => doc.data() as DoorConfig);
  } catch (error) {
    console.error('Error fetching doors:', error);
    return generateDoors();
  }
}

export async function saveDoors(doors: DoorConfig[]): Promise<void> {
  const batch = db.batch();
  doors.forEach(door => {
    const ref = db.collection(COLLECTION_NAME).doc(door.id.toString());
    batch.set(ref, door);
  });
  await batch.commit();
}

export async function resetDoorsToDefault(): Promise<DoorConfig[]> {
  const defaults = generateDoors();
  await saveDoors(defaults);
  return defaults;
}
