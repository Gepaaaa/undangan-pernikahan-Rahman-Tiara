import { WEDDING_META } from '@/src/data/weddingData';

interface OrnamentProps {
  tone?: 'light' | 'dark';
  className?: string;
}

export function BotanicalDivider({ tone = 'light', className = '' }: OrnamentProps) {
  const lineColor = tone === 'dark' ? 'bg-[#D9C4A0]/45' : 'bg-[#CBB084]/75';
  const strokeColor = tone === 'dark' ? '#E8D5B5' : '#A9814C';

  return (
    <div
      className={`flex items-center justify-center gap-3 ${className}`}
      aria-hidden="true"
    >
      <span className={`h-px w-12 sm:w-16 ${lineColor}`} />
      <svg
        width="34"
        height="14"
        viewBox="0 0 34 14"
        fill="none"
        xmlns="http://www.w3.org/2000/svg"
        className="shrink-0"
      >
        <path
          d="M1 7C5.5 7 9.5 4.2 13 1.5C11.2 4.8 9.2 6.6 5.5 7C9.2 7.4 11.2 9.2 13 12.5C9.5 9.8 5.5 7 1 7Z"
          stroke={strokeColor}
          strokeWidth="0.9"
          strokeLinecap="round"
          strokeLinejoin="round"
        />
        <path
          d="M33 7C28.5 7 24.5 4.2 21 1.5C22.8 4.8 24.8 6.6 28.5 7C24.8 7.4 22.8 9.2 21 12.5C24.5 9.8 28.5 7 33 7Z"
          stroke={strokeColor}
          strokeWidth="0.9"
          strokeLinecap="round"
          strokeLinejoin="round"
        />
        <path
          d="M17 4L20 7L17 10L14 7L17 4Z"
          fill={strokeColor}
          fillOpacity="0.85"
        />
      </svg>
      <span className={`h-px w-12 sm:w-16 ${lineColor}`} />
    </div>
  );
}

export function MonogramSeal({ tone = 'light', size = 'md' }: { tone?: 'light' | 'dark'; size?: 'sm' | 'md' | 'lg' }) {
  const initialGroom = WEDDING_META.groomShort.charAt(0);
  const initialBride = WEDDING_META.brideShort.charAt(0);

  const dims =
    size === 'sm'
      ? 'h-14 w-14 text-lg'
      : size === 'lg'
        ? 'h-24 w-24 text-3xl'
        : 'h-20 w-20 text-2xl';

  const outerBorder =
    tone === 'dark' ? 'border-[#E8D5B5]/55 text-[#FAF7F2]' : 'border-[#A9814C]/55 text-[#1E3A56]';
  const innerBorder =
    tone === 'dark' ? 'border-[#E8D5B5]/30' : 'border-[#D9C4A0]/80';
  const ampColor = tone === 'dark' ? 'text-[#E8D5B5]' : 'text-[#A9814C]';

  return (
    <div
      className={`relative mx-auto flex items-center justify-center rounded-full border ${outerBorder} ${dims} select-none`}
      aria-hidden="true"
    >
      <span className={`absolute inset-1.5 rounded-full border ${innerBorder}`} />
      <span className="relative flex items-baseline gap-0.5 font-display font-medium tracking-wider">
        <span>{initialGroom}</span>
        <span className={`font-script text-[1.15em] leading-none mx-0.5 ${ampColor}`}>&amp;</span>
        <span>{initialBride}</span>
      </span>
    </div>
  );
}

export function CornerAccent({
  position,
  tone = 'light',
  variant = 'card',
}: {
  position: 'tl' | 'tr' | 'bl' | 'br';
  tone?: 'light' | 'dark';
  variant?: 'frame' | 'card' | 'lg';
}) {
  const borderColor = tone === 'dark' ? 'border-[#E8D5B5]/45' : 'border-[#CBB084]/85';

  // Exact concentric radii: parentRadius - parentBorder(1px) - inset
  // frame: rounded-xl (12px), inset 8px (top-2) -> r = 3px
  // card:  rounded-3xl (24px), inset 10px (top-2.5) -> r = 13px
  // lg:    rounded-[2rem] (32px), inset 12px (top-3) -> r = 19px
  const config = {
    frame: {
      size: 'h-5 w-5',
      tl: 'top-2 left-2 border-t border-l rounded-tl-[3px]',
      tr: 'top-2 right-2 border-t border-r rounded-tr-[3px]',
      bl: 'bottom-2 left-2 border-b border-l rounded-bl-[3px]',
      br: 'bottom-2 right-2 border-b border-r rounded-br-[3px]',
    },
    card: {
      size: 'h-7 w-7',
      tl: 'top-2.5 left-2.5 border-t border-l rounded-tl-[13px]',
      tr: 'top-2.5 right-2.5 border-t border-r rounded-tr-[13px]',
      bl: 'bottom-2.5 left-2.5 border-b border-l rounded-bl-[13px]',
      br: 'bottom-2.5 right-2.5 border-b border-r rounded-br-[13px]',
    },
    lg: {
      size: 'h-8 w-8',
      tl: 'top-3 left-3 border-t border-l rounded-tl-[19px]',
      tr: 'top-3 right-3 border-t border-r rounded-tr-[19px]',
      bl: 'bottom-3 left-3 border-b border-l rounded-bl-[19px]',
      br: 'bottom-3 right-3 border-b border-r rounded-br-[19px]',
    },
  }[variant];

  return (
    <span
      className={`pointer-events-none absolute m-0 ${config.size} ${borderColor} ${config[position]}`}
      aria-hidden="true"
    />
  );
}
