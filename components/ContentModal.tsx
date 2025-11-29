'use client';

import { X, Music, Pause, Play } from 'lucide-react';
import { useEffect, useState, useRef } from 'react';
import { DayContent } from '@/lib/contentService';

interface ContentModalProps {
    isOpen: boolean;
    onClose: () => void;
    day: number;
    content?: DayContent;
}

export default function ContentModal({ isOpen, onClose, day, content }: ContentModalProps) {
    const [isPlaying, setIsPlaying] = useState(false);
    const [isRendered, setIsRendered] = useState(false);
    const [isVisible, setIsVisible] = useState(false);
    const [rotation, setRotation] = useState(0);
    const [activeDay, setActiveDay] = useState(day);
    const [displayContent, setDisplayContent] = useState(content);
    const [remainingTime, setRemainingTime] = useState(0);

    const audioRef = useRef<HTMLAudioElement | null>(null);

    useEffect(() => {
        if (isOpen) {
            setActiveDay(day); // Update active day when opening
            setDisplayContent(content); // Update content when opening
            setIsRendered(true);
            // Random rotation between -3 and 3
            setRotation(Math.random() * 6 - 3);

            // Double RAF to ensure browser paints the initial state before transitioning
            requestAnimationFrame(() => {
                requestAnimationFrame(() => {
                    setIsVisible(true);
                });
            });
        } else {
            setIsVisible(false);
            const timer = setTimeout(() => setIsRendered(false), 300); // Wait for exit animation
            return () => clearTimeout(timer);
        }
    }, [isOpen, day, content]);

    useEffect(() => {
        if (!isOpen) {
            setIsPlaying(false);
            setRemainingTime(0);
            if (audioRef.current) {
                audioRef.current.pause();
                audioRef.current.currentTime = 0;
            }
        }
    }, [isOpen]);

    const toggleAudio = () => {
        if (!audioRef.current) return;

        if (isPlaying) {
            audioRef.current.pause();
            audioRef.current.currentTime = 0; // Reset to start (Stop behavior)
        } else {
            audioRef.current.play();
        }
        setIsPlaying(!isPlaying);
    };

    if (!isRendered) return null;

    return (
        <div
            className={`fixed inset-0 z-[100] flex items-center justify-center p-4 transition-opacity duration-300 ${isVisible ? 'opacity-100' : 'opacity-0'
                }`}
        >
            {/* Backdrop */}
            <div
                className="absolute inset-0 bg-black/60 backdrop-blur-sm"
                onClick={onClose}
            />

            {/* Modal Content */}
            <div
                className={`relative w-full max-w-md bg-[#fffdf5] rounded-xl shadow-2xl p-8 transform transition-all duration-500 cubic-bezier(0.34, 1.56, 0.64, 1) ${isVisible ? 'scale-100 opacity-100 translate-y-0' : 'scale-50 opacity-0 translate-y-10'
                    } border-2 border-[#e5e5e5]`}
                style={{
                    transform: isVisible
                        ? `scale(1) translateY(0) rotate(${rotation}deg)`
                        : `scale(0.5) translateY(40px) rotate(${rotation}deg)`
                }}
            >
                <button
                    onClick={onClose}
                    className="absolute top-2 right-2 p-2 hover:bg-black/5 rounded-full transition-colors"
                >
                    <X className="w-6 h-6 text-gray-500" />
                </button>

                <div className="text-center space-y-6">
                    <h2 className="text-3xl font-serif text-red-800 font-bold border-b-2 border-red-100 pb-2 inline-block">
                        {activeDay} Décembre
                    </h2>

                    <div className="py-4 text-left font-handwriting text-lg text-gray-700 leading-relaxed whitespace-pre-wrap">
                        {displayContent?.body || (
                            <>
                                <p className="mb-4">Cher ami,</p>
                                <p>
                                    Le contenu pour ce jour n'est pas encore disponible. Revenez plus tard !
                                </p>
                                <p className="mt-4 font-bold text-right">- Le Père Noël</p>
                            </>
                        )}
                        {displayContent?.signature && (
                            <p className="mt-4 font-bold text-right">{displayContent.signature}</p>
                        )}
                    </div>

                    {displayContent?.mp3 && (
                        <div className="flex flex-col items-center gap-2 pt-4">
                            <audio
                                ref={audioRef}
                                src={`/mp3/${displayContent.mp3}`}
                                onEnded={() => {
                                    setIsPlaying(false);
                                    setRemainingTime(0);
                                    if (audioRef.current) audioRef.current.currentTime = 0;
                                }}
                                onTimeUpdate={() => {
                                    if (audioRef.current) {
                                        const remaining = Math.max(0, audioRef.current.duration - audioRef.current.currentTime);
                                        setRemainingTime(remaining);
                                    }
                                }}
                                onLoadedMetadata={() => {
                                    if (audioRef.current) {
                                        setRemainingTime(audioRef.current.duration);
                                    }
                                }}
                            />
                            <div className="flex items-center gap-4">
                                <button
                                    onClick={toggleAudio}
                                    className={`flex items-center gap-3 px-6 py-3 rounded-full font-bold transition-all transform hover:scale-105 ${isPlaying
                                        ? 'bg-red-100 text-red-600 shadow-inner'
                                        : 'bg-red-600 text-white shadow-lg hover:bg-red-700'
                                        }`}
                                >
                                    {isPlaying ? <Pause className="w-5 h-5" /> : <Play className="w-5 h-5" />}
                                    {isPlaying ? 'Stop' : 'Ecouter'}
                                </button>

                                {isPlaying && (
                                    <span className="font-mono text-gray-600 font-bold">
                                        {(() => {
                                            if (isNaN(remainingTime)) return "0:00";
                                            const mins = Math.floor(remainingTime / 60);
                                            const secs = Math.floor(remainingTime % 60);
                                            return `${mins}:${secs.toString().padStart(2, '0')}`;
                                        })()}
                                    </span>
                                )}
                            </div>
                        </div>
                    )}
                </div>
            </div>
        </div>
    );
}
