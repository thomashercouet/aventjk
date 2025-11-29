import { initializeApp, getApps, getApp } from 'firebase/app';
import { getFirestore, doc, onSnapshot, setDoc, updateDoc } from 'firebase/firestore';

const firebaseConfig = {
    apiKey: process.env.NEXT_PUBLIC_FIREBASE_API_KEY,
    authDomain: process.env.NEXT_PUBLIC_FIREBASE_AUTH_DOMAIN,
    projectId: process.env.NEXT_PUBLIC_FIREBASE_PROJECT_ID,
    storageBucket: process.env.NEXT_PUBLIC_FIREBASE_STORAGE_BUCKET,
    messagingSenderId: process.env.NEXT_PUBLIC_FIREBASE_MESSAGING_SENDER_ID,
    appId: process.env.NEXT_PUBLIC_FIREBASE_APP_ID,
};

// Initialize Firebase
const app = !getApps().length ? initializeApp(firebaseConfig) : getApp();
const db = getFirestore(app);

export { db };

// Helper to subscribe to doors state
export const subscribeToDoors = (
    isNight: boolean,
    callback: (doors: Record<number, boolean>) => void
) => {
    if (!process.env.NEXT_PUBLIC_FIREBASE_PROJECT_ID) {
        console.warn("Firebase config missing, using local state only.");
        return () => { };
    }

    const docId = isNight ? "calendar_2025_night" : "calendar_2025_day";

    const unsubscribe = onSnapshot(doc(db, "advent", docId), (doc) => {
        if (doc.exists()) {
            callback(doc.data() as Record<number, boolean>);
        } else {
            setDoc(doc.ref, {});
            callback({});
        }
    });

    return unsubscribe;
};

export const toggleDoorGlobal = async (id: number, isNight: boolean, isOpen: boolean) => {
    if (!process.env.NEXT_PUBLIC_FIREBASE_PROJECT_ID) return;

    try {
        const docId = isNight ? "calendar_2025_night" : "calendar_2025_day";
        const ref = doc(db, "advent", docId);
        // isOpen is the NEW state we want
        if (isOpen) {
            await setDoc(ref, { [id]: true }, { merge: true });
        } else {
            await updateDoc(ref, { [id]: false });
        }
    } catch (e) {
        console.error("Error toggling door:", e);
    }
};
