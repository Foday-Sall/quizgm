import { type CSSProperties, useEffect, useRef } from 'react';
import { type FurShape, mountFur } from '@/lib/fur';
import { cn } from '@/lib/utils';

interface FurMascotProps {
    color?: string;
    shape?: FurShape;
    fluff?: number;
    density?: number;
    mess?: number;
    seed?: number;
    padColor?: string;
    pettable?: boolean;
    className?: string;
    style?: CSSProperties;
}

/** A furry canvas mascot you can pet with the pointer. */
export function FurMascot({
    color = '#ff3e00',
    shape = 'heart',
    fluff = 1,
    density = 1,
    mess = 0.5,
    seed = 7,
    padColor,
    pettable = true,
    className,
    style,
}: FurMascotProps) {
    const wrapRef = useRef<HTMLDivElement>(null);
    const canvasRef = useRef<HTMLCanvasElement>(null);

    useEffect(() => {
        if (!wrapRef.current || !canvasRef.current) return;
        return mountFur(wrapRef.current, canvasRef.current, { color, shape, fluff, density, mess, seed, padColor, pettable });
    }, [color, shape, fluff, density, mess, seed, padColor, pettable]);

    return (
        <div
            ref={wrapRef}
            role="img"
            aria-label="Pettable fur mascot"
            className={cn('relative overflow-hidden leading-none', className)}
            style={style}
        >
            <canvas ref={canvasRef} className="pointer-events-none absolute block" aria-hidden="true" />
        </div>
    );
}
