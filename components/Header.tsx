'use client';

import DayNightToggle from './DayNightToggle';

interface HeaderProps {
    isNight: boolean;
    onToggle: () => void;
}

export default function Header({ isNight, onToggle }: HeaderProps) {
    return (
        <header
            className="w-full flex items-center justify-between px-6 py-4 shadow-lg border-b transition-colors duration-500 bg-[#0f172a] border-yellow-500/20 text-yellow-100"
            style={{
                backgroundImage: `radial-gradient(circle at 50% 50%, rgba(255, 255, 255, 0.05) 1px, transparent 1px), radial-gradient(circle at 10% 20%, rgba(255, 215, 0, 0.1) 2px, transparent 2px)`,
                backgroundSize: '20px 20px, 60px 60px'
            }}
        >
            <h1 className="text-2xl md:text-4xl font-cursive drop-shadow-sm truncate pt-1 text-yellow-100 drop-shadow-[0_0_5px_rgba(253,224,71,0.3)]">
                Calendrier de l'Avent
            </h1>
            <div className="transform scale-90 origin-right">
                <DayNightToggle isNight={isNight} onToggle={onToggle} />
            </div>
        </header>
    );
}
