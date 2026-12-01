import type { Direction } from '../game/types';

/**
 * Bespoke sculpted directional arrow glyph for porcelain puzzle tiles.
 */
export function ArrowGlyph({
  dir,
  color,
  className = 'w-6 h-6',
}: {
  dir: Direction;
  color: string;
  className?: string;
}) {
  const rotation =
    dir === 'UP' ? 0 : dir === 'RIGHT' ? 90 : dir === 'DOWN' ? 180 : 270;

  return (
    <svg
      viewBox="0 0 32 32"
      fill="none"
      aria-hidden="true"
      className={className}
      style={{ transform: `rotate(${rotation}deg)` }}
    >
      {/* Crisp tapered shaft */}
      <path
        d="M16 25.5V7.5"
        stroke={color}
        strokeWidth="2.9"
        strokeLinecap="round"
      />
      {/* Sculpted chevron head */}
      <path
        d="M8.5 14.5L16 6.8L23.5 14.5"
        stroke={color}
        strokeWidth="2.9"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
      {/* Subtle fletch accent dot at tail for instantaneous directional reading */}
      <circle cx="16" cy="25.5" r="1.4" fill={color} opacity="0.5" />
    </svg>
  );
}

/**
 * Sculpted porcelain heart-petal life indicator (active vs spent).
 */
export function PetalLifeIcon({
  alive,
  justLost = false,
  aliveColor,
  spentColor,
}: {
  alive: boolean;
  justLost?: boolean;
  aliveColor: string;
  spentColor: string;
}) {
  return (
    <svg
      viewBox="0 0 24 24"
      fill="none"
      aria-hidden="true"
      className={`w-5 h-5 transition-transform duration-200 ${
        justLost ? 'animate-heart-break' : ''
      }`}
    >
      <path
        d="M12 20.4C12 20.4 4.2 15.1 4.2 9.2C4.2 6.4 6.4 4.3 9.1 4.3C10.6 4.3 11.5 5 12 6C12.5 5 13.4 4.3 14.9 4.3C17.6 4.3 19.8 6.4 19.8 9.2C19.8 15.1 12 20.4 12 20.4Z"
        fill={alive ? aliveColor : 'transparent'}
        stroke={alive ? aliveColor : spentColor}
        strokeWidth="1.9"
        strokeLinejoin="round"
        opacity={alive ? 1 : 0.42}
      />
      {alive && (
        <path
          d="M8.3 8.1C8.8 7.3 9.6 7 10.2 7"
          stroke="#FFFFFF"
          strokeWidth="1.35"
          strokeLinecap="round"
          opacity="0.65"
        />
      )}
    </svg>
  );
}

/**
 * Bespoke architectural compass-vane lockup emblem for the Title Screen.
 */
export function VaneBrandLockup({
  color = '#16282A',
  accent = '#236E64',
}: {
  color?: string;
  accent?: string;
}) {
  return (
    <div className="flex flex-col items-center select-none">
      <svg
        viewBox="0 0 72 72"
        fill="none"
        aria-hidden="true"
        className="w-14 h-14 mb-3"
      >
        {/* Outer serene compass ring */}
        <circle
          cx="36"
          cy="36"
          r="30"
          stroke={color}
          strokeOpacity="0.16"
          strokeWidth="1.25"
        />
        <circle
          cx="36"
          cy="36"
          r="22"
          stroke={accent}
          strokeOpacity="0.28"
          strokeWidth="1"
          strokeDasharray="3 4"
        />
        {/* Four directional micro-vanes */}
        <path
          d="M36 9L40.5 22H31.5L36 9Z"
          fill={accent}
        />
        <path
          d="M63 36L50 40.5V31.5L63 36Z"
          fill={color}
          fillOpacity="0.34"
        />
        <path
          d="M36 63L31.5 50H40.5L36 63Z"
          fill={color}
          fillOpacity="0.34"
        />
        <path
          d="M9 36L22 31.5V40.5L9 36Z"
          fill={color}
          fillOpacity="0.34"
        />
        {/* Center ceramic stone */}
        <circle cx="36" cy="36" r="5" fill="#FFFFFF" stroke={accent} strokeWidth="2.2" />
      </svg>

      <h1
        className="font-display text-5xl sm:text-6xl font-medium tracking-tight leading-none"
        style={{ color }}
      >
        Vane
      </h1>
      <p
        className="mt-2.5 text-sm sm:text-[15px] tracking-wide"
        style={{ color: 'rgba(22, 40, 42, 0.66)' }}
      >
        Release every arrow into open space
      </p>
    </div>
  );
}

/**
 * Crisp miniature SVG silhouette preview of a level pattern.
 */
export function PatternMiniPreview({
  pattern,
  fillColor,
  emptyColor,
  size = 44,
}: {
  pattern: string[];
  fillColor: string;
  emptyColor: string;
  size?: number;
}) {
  const rows = pattern.length;
  const cols = pattern[0]?.length ?? 1;
  const maxDim = Math.max(rows, cols);
  const cell = 100 / maxDim;
  const padX = ((maxDim - cols) * cell) / 2;
  const padY = ((maxDim - rows) * cell) / 2;
  const gap = Math.max(1.8, cell * 0.16);
  const rectSize = Math.max(2, cell - gap);
  const radius = rectSize * 0.24;

  return (
    <svg
      width={size}
      height={size}
      viewBox="0 0 100 100"
      aria-hidden="true"
      className="shrink-0"
    >
      {pattern.map((line, r) =>
        Array.from(line).map((ch, c) => {
          const isFilled = ch === '#';
          return (
            <rect
              key={`${r}-${c}`}
              x={padX + c * cell + gap / 2}
              y={padY + r * cell + gap / 2}
              width={rectSize}
              height={rectSize}
              rx={radius}
              fill={isFilled ? fillColor : emptyColor}
              opacity={isFilled ? 0.92 : 0.3}
            />
          );
        })
      )}
    </svg>
  );
}
