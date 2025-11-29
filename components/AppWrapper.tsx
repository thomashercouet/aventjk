'use client';

import { useState, useEffect } from 'react';
import Header from './Header';
import CalendarContainer from './CalendarContainer';
import { DoorConfig } from '@/lib/doorsConfig';
import { ContentConfig } from '@/lib/contentService';
import { GlobalState } from '@/lib/stateService';

interface AppWrapperProps {
    doors: DoorConfig[];
    content: ContentConfig;
}

export default function AppWrapper({ doors, content }: AppWrapperProps) {
    const [isNight, setIsNight] = useState(false);
    const [globalState, setGlobalState] = useState<GlobalState | null>(null);

    const fetchState = async () => {
        try {
            const res = await fetch('/api/state');
            const data = await res.json();
            setGlobalState(data);
        } catch (error) {
            console.error('Failed to fetch state:', error);
        }
    };

    useEffect(() => {
        fetchState();
        const interval = setInterval(fetchState, 5000); // Poll every 5 seconds
        return () => clearInterval(interval);
    }, []);

    const handleDoorOpen = async (id: number, theme: 'day' | 'night', isOpen: boolean) => {
        // Optimistic update
        setGlobalState(prev => {
            if (!prev) return null;
            return {
                ...prev,
                doors: {
                    ...prev.doors,
                    [theme]: {
                        ...prev.doors[theme],
                        [id]: isOpen
                    }
                }
            };
        });

        await fetch('/api/state', {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({ action: 'updateDoor', id, isOpen, theme })
        });
        fetchState(); // Sync
    };

    return (
        <main className="min-h-screen bg-gray-900 flex flex-col">
            <Header isNight={isNight} onToggle={() => setIsNight(!isNight)} />
            <CalendarContainer
                isNight={isNight}
                doors={doors}
                content={content}
                globalState={globalState}
                onDoorOpen={handleDoorOpen}
            />

            <footer
                className="p-8 text-center text-sm bg-[#0f172a] text-yellow-100/60 border-t border-yellow-500/20"
                style={{
                    backgroundImage: `radial-gradient(circle at 50% 50%, rgba(255, 255, 255, 0.05) 1px, transparent 1px), radial-gradient(circle at 10% 20%, rgba(255, 215, 0, 0.1) 2px, transparent 2px)`,
                    backgroundSize: '20px 20px, 60px 60px'
                }}
            >
                © 2025 - Joyeuses Fêtes
            </footer>
        </main>
    );
}
