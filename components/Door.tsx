'use client';

import { DoorConfig } from '@/lib/doorsConfig';
import { DayContent } from '@/lib/contentService';
import { Gift, Sparkles, Music } from 'lucide-react';
import { useState, useEffect } from 'react';
import { cn } from '@/lib/utils';

interface DoorProps {
    config: DoorConfig;
    containerSize: { width: number; height: number };
    content?: DayContent;
    isOpen: boolean;
    isLocked: boolean;
    onToggle: () => void;
    onGiftClick: () => void;
}

export default function Door({ config, containerSize, content, isOpen, isLocked, onToggle, onGiftClick }: DoorProps) {
    const [showSparkles, setShowSparkles] = useState(false);
    const [isHovered, setIsHovered] = useState(false);

    useEffect(() => {
        if (showSparkles) {
            const timer = setTimeout(() => setShowSparkles(false), 1000);
            return () => clearTimeout(timer);
        }
    }, [showSparkles]);

    const handleDoorClick = () => {
        if (isLocked) return;

        if (!isOpen) {
            setShowSparkles(true);
        }
        onToggle();
    };

    const handleGiftClick = (e: React.MouseEvent) => {
        e.stopPropagation();
        if (isOpen) {
            onGiftClick();
        }
    };

    const renderContent = () => {
        if (content?.customEmoji) {
            return <span className="text-4xl filter drop-shadow-lg">{content.customEmoji}</span>;
        }
        if (content?.mp3) {
            return <span className="text-4xl filter drop-shadow-lg">🎧</span>;
        }
        return <span className="text-4xl filter drop-shadow-lg">🎁</span>;
    };

    return (
        <div
            className="absolute z-10 perspective-1000"
            style={{
                top: `${config.top}%`,
                left: `${config.left}%`,
                width: `${config.width}%`,
                aspectRatio: '1 / 1',
            }}
            onMouseEnter={() => setIsHovered(true)}
            onMouseLeave={() => setIsHovered(false)}
        >
            {/* The Door Flap */}
            <div
                onClick={handleDoorClick}
                className={cn(
                    "relative w-full h-full transition-all duration-700 transform-style-3d cursor-pointer origin-left shadow-sm",
                    isOpen ? "rotate-y-[-110deg] border-none" : "rotate-y-0 border border-black/80",
                    isLocked ? "cursor-not-allowed opacity-80" : "cursor-pointer hover:border-yellow-400"
                )}
            >
                {/* Front of the door */}
                <div className={cn(
                    "absolute inset-0 backface-hidden overflow-hidden transition-opacity duration-700",
                    "bg-transparent"
                )}>
                    {/* Number */}
                    <div className="absolute inset-0 flex items-center justify-center hover:bg-black/10 transition-colors">
                        <span
                            className={cn(
                                "font-bold",
                                config.width < 10 ? "text-sm" : "text-2xl",
                                isLocked ? "text-gray-400" : "text-white"
                            )}
                            style={{ textShadow: isLocked ? 'none' : '0 0 4px black, 0 0 8px black' }}
                        >
                            {config.day}
                        </span>
                    </div>
                </div>

                {/* Back of the door */}
                <div className="absolute inset-0 backface-hidden rotate-y-180 bg-white/10 flex items-center justify-center border border-white/20">
                </div>
            </div>

            {/* Behind the door (The Gift) */}
            <div
                className={cn(
                    "absolute inset-0 -z-10 flex items-center justify-center shadow-inner transition-opacity duration-500",
                    isOpen ? "opacity-100 bg-white/50" : "opacity-0"
                )}
            >
                <div
                    className="relative group cursor-pointer transition-transform hover:scale-110"
                    onClick={handleGiftClick}
                >
                    {renderContent()}
                    {showSparkles && (
                        <>
                            <Sparkles className="absolute -top-4 -left-4 w-6 h-6 text-yellow-400 animate-sparkle" style={{ animationDelay: '0.1s' }} />
                            <Sparkles className="absolute -top-2 -right-4 w-4 h-4 text-white animate-sparkle" style={{ animationDelay: '0.2s' }} />
                            <Sparkles className="absolute -bottom-4 left-0 w-5 h-5 text-yellow-200 animate-sparkle" style={{ animationDelay: '0.3s' }} />
                        </>
                    )}
                </div>
            </div>
        </div>
    );
}
