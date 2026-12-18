import type { ComponentType } from 'react';

/** Any icon component: Lucide icons and the subject SVG icons both fit this shape. */
export type IconComponent = ComponentType<{
    className?: string;
    size?: number | string;
    strokeWidth?: number;
    'aria-hidden'?: boolean | 'true' | 'false';
}>;
