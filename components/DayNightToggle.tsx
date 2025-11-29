'use client';

import { Moon, Sun } from 'lucide-react';

interface DayNightToggleProps {
    isNight: boolean;
    onToggle: () => void;
}

export default function DayNightToggle({ isNight, onToggle }: DayNightToggleProps) {
    return (
        <button
            onClick={onToggle}
            className="p-2 rounded-full bg-white/20 backdrop-blur-md border border-white/30 shadow-lg hover:bg-white/30 transition-all active:scale-95"
            aria-label="Toggle Day/Night"
        >
            {isNight ? (
                <Moon className="w-8 h-8 text-yellow-200 drop-shadow-[0_0_8px_rgba(253,224,71,0.5)]" />
            ) : (
                <Sun className="w-8 h-8 text-orange-400 drop-shadow-[0_0_8px_rgba(251,146,60,0.5)]" />
            )}
        </button>
    );
}
