import { Lock } from 'lucide-react';
import type { ThumbArt } from '@/data/courses';

const LABELS: Record<ThumbArt, [string, string]> = {
  kurti: ['CENTER FRONT ON FOLD', 'BUST LINE'],
  vault: ['GRAINLINE', 'NOTCH'],
  blouse: ['ARMHOLE CURVE', 'BUST LINE'],
  sleeve: ['ARMHOLE CURVE', 'GRAINLINE'],
  tape: ['BUST LINE', 'NOTCH'],
  boutique: ['GRAINLINE', 'NOTCH'],
  collar: ['CENTER FRONT ON FOLD', 'NOTCH'],
  custom: ['COURSE COVER', 'SVARAKSHIYA'],
};

function Art({ art }: { art: ThumbArt }) {
  const line = 'stroke-brand';
  const soft = 'stroke-muted-foreground';
  switch (art) {
    case 'kurti':
      return (
        <g fill="none" strokeWidth="1.6">
          <path
            className={line}
            d="M140 30 L118 34 Q112 48 100 56 L104 150 L180 150 L184 56 Q170 48 164 34 Z"
          />
          <path className={line} d="M118 34 Q140 52 164 34" />
          <path className={soft} strokeDasharray="4 4" d="M142 34 V150" />
          <path className={soft} strokeDasharray="2 3" d="M100 78 H184" />
          <path
            className="stroke-brass"
            d="M200 60 V140 M195 66 L200 60 L205 66 M195 134 L200 140 L205 134"
          />
        </g>
      );
    case 'vault':
      return (
        <g fill="none" strokeWidth="1.6">
          {[0, 1, 2, 3, 4].map((i) => (
            <rect
              key={i}
              x={86 + i * 14}
              y={40 + i * 6}
              width="70"
              height="92"
              rx="4"
              className={i === 4 ? 'fill-card stroke-brass' : `fill-card ${soft}`}
            />
          ))}
          <path
            className="stroke-brass"
            d="M156 82 h40 M156 96 h30 M156 110 h36"
            transform="translate(-50 0)"
          />
        </g>
      );
    case 'blouse':
      return (
        <g fill="none" strokeWidth="1.6">
          <path className={line} d="M96 40 L130 36 Q140 60 168 62 L176 130 L92 130 Z" />
          <path className={line} d="M130 36 Q122 70 150 92 Q160 110 150 130" />
          <path className={soft} strokeDasharray="2 3" d="M92 86 H176" />
          <circle cx="134" cy="88" r="16" className="stroke-brass" />
        </g>
      );
    case 'sleeve':
      return (
        <g fill="none" strokeWidth="1.6">
          <path className={line} d="M80 120 Q90 50 140 40 Q190 50 200 120 L180 140 L100 140 Z" />
          <path className={soft} strokeDasharray="4 4" d="M140 40 V140" />
          <path className="stroke-brass" d="M80 120 H200" strokeDasharray="2 3" />
        </g>
      );
    case 'tape':
      return (
        <g fill="none" strokeWidth="1.6">
          <path
            className="stroke-brass"
            strokeWidth="10"
            strokeLinecap="round"
            d="M70 120 Q110 40 160 80 T220 70"
          />
          <path
            className="stroke-card"
            strokeWidth="1.2"
            strokeDasharray="1 6"
            d="M70 120 Q110 40 160 80 T220 70"
          />
          <ellipse cx="120" cy="140" rx="34" ry="10" className={soft} />
        </g>
      );
    case 'boutique':
      return (
        <g fill="none" strokeWidth="1.6">
          <path
            className={line}
            d="M140 32 v14 M126 46 h28 l-6 14 Q160 80 156 110 L162 140 H118 L124 110 Q120 80 132 60 Z"
          />
          <path className={soft} d="M110 148 h60" />
          <path className="stroke-brass" d="M186 54 l18 0 l0 18 l-22 22 l-18 -18 Z" />
          <circle cx="197" cy="61" r="2.5" className="stroke-brass" />
        </g>
      );
    case 'collar':
      return (
        <g fill="none" strokeWidth="1.6">
          <path className={line} d="M90 60 Q140 110 190 60" />
          <path className={line} d="M90 60 Q100 96 140 104 Q180 96 190 60" />
          <path className="stroke-brass" d="M110 74 Q140 130 170 74" />
          <path className={soft} strokeDasharray="4 4" d="M140 40 V150" />
        </g>
      );
    case 'custom':
      return null;
  }
}

export function CourseThumb({
  art,
  locked,
  customArtUrl,
}: {
  art: ThumbArt;
  locked?: boolean;
  customArtUrl?: string;
}) {
  const [a, b] = LABELS[art];
  return (
    <div className="relative aspect-video overflow-hidden bg-surface-2 drafting-grid">
      {art === 'custom' && customArtUrl ? (
        <img
          src={customArtUrl}
          alt=""
          className="absolute inset-0 size-full object-cover"
          loading="lazy"
        />
      ) : (
        <svg viewBox="0 0 280 158" className="absolute inset-0 size-full" aria-hidden="true">
          <Art art={art} />
          <text
            x="12"
            y="20"
            className="fill-muted-foreground"
            fontSize="7"
            fontWeight="700"
            letterSpacing="1.4"
          >
            {a}
          </text>
          <text
            x="268"
            y="150"
            textAnchor="end"
            className="fill-muted-foreground"
            fontSize="7"
            fontWeight="700"
            letterSpacing="1.4"
          >
            {b}
          </text>
        </svg>
      )}
      {locked && (
        <div className="absolute inset-0 flex items-center justify-center bg-overlay">
          <span className="flex size-12 items-center justify-center rounded-full bg-card text-foreground shadow-md">
            <Lock className="size-5" />
          </span>
        </div>
      )}
    </div>
  );
}
