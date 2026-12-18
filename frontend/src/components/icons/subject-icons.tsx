/**
 * Subject icons. Custom SVG artwork, kept in src/assets/icons/subjects.
 * They're used as images, so their own colours are kept.
 */
import agricultureSvg from '@/assets/icons/subjects/agriculture-icon.svg';
import englishSvg from '@/assets/icons/subjects/eng-icon.svg';
import mathsSvg from '@/assets/icons/subjects/math-icon.svg';
import scienceSvg from '@/assets/icons/subjects/science-icon.svg';
import sesSvg from '@/assets/icons/subjects/ses-icon.svg';
import type { IconComponent } from '@/components/icons/types';

function SubjectImage({ src, className, size = 24 }: { src: string; className?: string; size?: number | string }) {
    return <img src={src} alt="" aria-hidden="true" width={size} height={size} className={className} draggable={false} decoding="async" />;
}

export const MathsIcon: IconComponent = (props) => <SubjectImage src={mathsSvg} {...props} />;
export const EnglishIcon: IconComponent = (props) => <SubjectImage src={englishSvg} {...props} />;
export const ScienceIcon: IconComponent = (props) => <SubjectImage src={scienceSvg} {...props} />;
export const SesIcon: IconComponent = (props) => <SubjectImage src={sesSvg} {...props} />;
export const AgricultureIcon: IconComponent = (props) => <SubjectImage src={agricultureSvg} {...props} />;
