'use client';

import { useRef, useEffect, useState } from 'react';
import { DoorConfig } from '@/lib/doorsConfig';
import { Lock, Gift } from 'lucide-react';
import { cn } from '@/lib/utils';

interface ScratchDoorProps {
    config: DoorConfig;
    isOpen: boolean; // From Firebase/Global state (means "fully scratched" in this context?) 
    // Actually, "isOpen" in the previous context meant "Door Open". 
    // Here, let's map: 
    // - Not Scratched -> Canvas Visible
    // - Scratched (Locally or Globally?) -> Canvas Gone, Gift Visible.
    // The user said "Opened for EVERYONE". So if someone scratches it, it's scratched for everyone?
    // "Oh, et si quelqu'un ouvre la case, elle est ouverte pour TOUT LE MONDE."
    // Yes. So if isOpen is true, we show the Gift directly.
    isLocked: boolean;
    onOpen: () => void; // Called when scratch is complete
    onGiftClick: () => void; // Called when gift is clicked
    backgroundImage: string;
}

export default function ScratchDoor({
    config,
    isOpen,
    isLocked,
    onOpen,
    onGiftClick,
    backgroundImage
}: ScratchDoorProps) {
    const canvasRef = useRef<HTMLCanvasElement>(null);
    const [isScratched, setIsScratched] = useState(isOpen);
    const [isPoofing, setIsPoofing] = useState(false);

    // Sync local state with prop
    useEffect(() => {
        if (isOpen) {
            setIsScratched(true);
        }
    }, [isOpen]);

    useEffect(() => {
        const canvas = canvasRef.current;
        if (!canvas || isScratched || isLocked) return;

        const ctx = canvas.getContext('2d');
        if (!ctx) return;

        // Setup canvas
        // We need to set actual pixel dimensions to match display size for sharp rendering
        // But since it's responsive, we might rely on CSS size and default canvas size, 
        // or better, use a ResizeObserver. For simplicity, let's set a fixed high res 
        // and scale it down with CSS, or just init once.
        const width = canvas.offsetWidth;
        const height = canvas.offsetHeight;
        canvas.width = width;
        canvas.height = height;

        // Draw the cover (Black square with number)
        // Actually, we want the "Cover" to be the image part + the number/border.
        // But drawing the image part on canvas is tricky if the image isn't loaded or CORS.
        // Easier: The canvas IS the cover. We fill it with a color or pattern.
        // User said: "Dont l'image serait l'image !". 
        // So the cover LOOKS like the background.
        // We can try to draw the background image onto the canvas.

        const img = new Image();
        img.src = backgroundImage;
        img.onload = () => {
            // Calculate source coordinates
            // The door is at config.left%, config.top% of the container.
            // We need to map that to the image's natural size.
            // This is getting complex to do perfectly on canvas.

            // ALTERNATIVE:
            // The "Cover" is a DIV with the background-image (just like the previous Door).
            // The "Scratch" effect is achieved by using `mask-image` or `clip-path`? 
            // No, standard scratch is a Canvas drawing "destination-out".

            // So:
            // Layer 1 (Bottom): The Gift (Hidden initially)
            // Layer 2 (Top): The Canvas.
            // The Canvas must look like the "Closed Door".
            // So we draw the background image segment onto the Canvas.

            const naturalWidth = img.naturalWidth;
            const naturalHeight = img.naturalHeight;

            const sx = (config.left / 100) * naturalWidth;
            const sy = (config.top / 100) * naturalHeight;
            const sWidth = (config.width / 100) * naturalWidth;
            const sHeight = (config.height / 100) * naturalHeight;

            ctx.drawImage(img, sx, sy, sWidth, sHeight, 0, 0, width, height);

            // Draw Border and Number
            ctx.strokeStyle = 'rgba(0,0,0,0.8)';
            ctx.lineWidth = 4;
            ctx.strokeRect(0, 0, width, height);

            ctx.fillStyle = 'rgba(0,0,0,0.5)'; // Slight darken to make number pop? Or just text.
            // ctx.fillRect(0, 0, width, height); 

            ctx.fillStyle = 'white';
            ctx.font = `bold ${Math.max(12, width / 2)}px sans-serif`;
            ctx.textAlign = 'center';
            ctx.textBaseline = 'middle';
            ctx.shadowColor = 'black';
            ctx.shadowBlur = 4;
            ctx.fillText(config.day.toString(), width / 2, height / 2);

            // If locked, draw lock
            if (isLocked) {
                // Draw lock icon or text
            }
        };

    }, [backgroundImage, config, isScratched, isLocked]);

    const handleMouseMove = (e: React.MouseEvent | React.TouchEvent) => {
        if (isScratched || isLocked) return;
        const canvas = canvasRef.current;
        if (!canvas) return;
        const ctx = canvas.getContext('2d');
        if (!ctx) return;

        const rect = canvas.getBoundingClientRect();
        let x, y;

        if ('touches' in e) {
            x = e.touches[0].clientX - rect.left;
            y = e.touches[0].clientY - rect.top;
        } else {
            x = (e as React.MouseEvent).clientX - rect.left;
            y = (e as React.MouseEvent).clientY - rect.top;
        }

        ctx.globalCompositeOperation = 'destination-out';
        ctx.beginPath();
        ctx.arc(x, y, 15, 0, Math.PI * 2);
        ctx.fill();

        checkScratchPercentage();
    };

    const checkScratchPercentage = () => {
        const canvas = canvasRef.current;
        if (!canvas) return;
        const ctx = canvas.getContext('2d');
        if (!ctx) return;

        // Sample pixels (optimization: sample every 4th or 10th pixel)
        const imageData = ctx.getImageData(0, 0, canvas.width, canvas.height);
        const pixels = imageData.data;
        let transparentPixels = 0;

        for (let i = 3; i < pixels.length; i += 4) {
            if (pixels[i] === 0) transparentPixels++;
        }

        const percentage = (transparentPixels / (pixels.length / 4)) * 100;

        if (percentage > 70) {
            finishScratch();
        }
    };

    const finishScratch = () => {
        setIsPoofing(true);
        setTimeout(() => {
            setIsScratched(true);
            onOpen(); // Notify parent/Firebase
        }, 500); // Wait for animation
    };

    return (
        <div
            className="absolute"
            style={{
                top: `${config.top}%`,
                left: `${config.left}%`,
                width: `${config.width}%`,
                height: `${config.height}%`, // We might need to force aspect ratio here if config isn't perfect
                aspectRatio: '1/1', // Force square
            }}
        >
            {/* The Gift (Underneath) */}
            <div
                onClick={isScratched ? onGiftClick : undefined}
                className={cn(
                    "absolute inset-0 flex items-center justify-center bg-yellow-100 border-2 border-yellow-400 shadow-inner cursor-pointer transition-transform hover:scale-105",
                    !isScratched && "pointer-events-none"
                )}
            >
                <Gift className="w-1/2 h-1/2 text-red-500 animate-bounce" />
            </div>

            {/* The Scratch Canvas (Cover) */}
            {!isScratched && (
                <canvas
                    ref={canvasRef}
                    className={cn(
                        "absolute inset-0 w-full h-full cursor-crosshair touch-none",
                        isPoofing && "animate-ping opacity-0 transition-opacity duration-500",
                        isLocked && "cursor-not-allowed opacity-80"
                    )}
                    onMouseMove={handleMouseMove}
                    onTouchMove={handleMouseMove}
                />
            )}

            {/* Locked Overlay (if needed, but canvas handles it visually) */}
            {isLocked && !isScratched && (
                <div className="absolute inset-0 flex items-center justify-center pointer-events-none">
                    <Lock className="w-1/3 h-1/3 text-white drop-shadow-md" />
                </div>
            )}
        </div>
    );
}
