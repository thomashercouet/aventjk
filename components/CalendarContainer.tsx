import { useRef, useState, useEffect } from 'react';
import Door from './Door';
import ContentModal from './ContentModal';
import { DoorConfig } from '@/lib/doorsConfig';
import { ContentConfig } from '@/lib/contentService';
import { GlobalState } from '@/lib/stateService';

interface CalendarContainerProps {
    isNight: boolean;
    doors: DoorConfig[];
    content: ContentConfig;
    globalState: GlobalState | null;
    onDoorOpen: (id: number, theme: 'day' | 'night', isOpen: boolean) => void;
}

export default function CalendarContainer({ isNight, doors, content, globalState, onDoorOpen }: CalendarContainerProps) {
    const containerRef = useRef<HTMLDivElement>(null);
    const [containerSize, setContainerSize] = useState({ width: 0, height: 0 });
    const [selectedDoorId, setSelectedDoorId] = useState<number | null>(null);

    useEffect(() => {
        const updateSize = () => {
            if (containerRef.current) {
                setContainerSize({
                    width: containerRef.current.offsetWidth,
                    height: containerRef.current.offsetHeight,
                });
            }
        };

        window.addEventListener('resize', updateSize);
        // Also update when the image loads
        const img = new Image();
        img.src = '/day.jpg';
        img.onload = updateSize;

        return () => window.removeEventListener('resize', updateSize);
    }, []);

    // Calculate effective date
    const getEffectiveDate = () => {
        if (globalState?.simulation.enabled && globalState.simulation.date) {
            return new Date(globalState.simulation.date);
        }
        return new Date();
    };

    const effectiveDate = getEffectiveDate();
    const currentDay = effectiveDate.getDate();
    const currentMonth = effectiveDate.getMonth(); // 0-indexed (11 is Dec)

    const currentTheme = isNight ? 'night' : 'day';

    return (
        <div className="w-full relative">
            <div
                ref={containerRef}
                className="relative w-full"
            >
                {/* Background Images */}
                {/* Day Image - acts as the reference for height */}
                <img
                    src="/day.jpg"
                    alt="Calendar Background Day"
                    className="w-full h-auto block select-none"
                    onLoad={() => {
                        if (containerRef.current) {
                            setContainerSize({
                                width: containerRef.current.offsetWidth,
                                height: containerRef.current.offsetHeight,
                            });
                        }
                    }}
                />

                {/* Night Image - overlays with transition */}
                <img
                    src="/night.jpg"
                    alt="Calendar Background Night"
                    className={`absolute inset-0 w-full h-full object-cover transition-opacity duration-1000 select-none ${isNight ? 'opacity-100' : 'opacity-0'}`}
                />

                {/* Doors Layer */}
                <div className="absolute inset-0 z-10">
                    {doors.map((door) => {
                        const isLocked = currentMonth !== 11 || door.day > currentDay;
                        const isOpen = globalState?.doors[currentTheme][door.id] || false;
                        const dayContent = content[currentTheme][door.day];

                        return (
                            <Door
                                key={door.id}
                                config={door}
                                containerSize={containerSize}
                                content={dayContent}
                                isOpen={isOpen}
                                isLocked={isLocked}
                                onToggle={() => onDoorOpen(door.id, currentTheme, !isOpen)}
                                onGiftClick={() => setSelectedDoorId(door.day)}
                            />
                        );
                    })}
                </div>
            </div>

            <ContentModal
                isOpen={!!selectedDoorId}
                onClose={() => setSelectedDoorId(null)}
                day={selectedDoorId || 0}
                content={selectedDoorId ? content[currentTheme][selectedDoorId] : undefined}
            />
        </div>
    );
}
