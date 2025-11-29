import fs from 'fs';
import path from 'path';
import { DoorConfig, generateDoors } from './doorsConfig';

const dataDir = path.join(process.cwd(), 'data');
const filePath = path.join(dataDir, 'doors.json');

export const getDoors = (): DoorConfig[] => {
    try {
        if (!fs.existsSync(filePath)) {
            const defaultDoors = generateDoors();
            saveDoors(defaultDoors);
            return defaultDoors;
        }
        const fileContent = fs.readFileSync(filePath, 'utf-8');
        return JSON.parse(fileContent);
    } catch (error) {
        console.error('Error reading doors.json:', error);
        return generateDoors(); // Fallback
    }
};

export const saveDoors = (doors: DoorConfig[]) => {
    try {
        if (!fs.existsSync(dataDir)) {
            fs.mkdirSync(dataDir, { recursive: true });
        }
        fs.writeFileSync(filePath, JSON.stringify(doors, null, 2));
    } catch (error) {
        console.error('Error saving doors.json:', error);
    }
};
