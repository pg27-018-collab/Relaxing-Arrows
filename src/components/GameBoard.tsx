import { useEffect, useMemo, useRef, useState } from 'react';
import { ArrowGlyph } from './Icons';
import type {
  ArrowTile,
  ChapterTheme,
  CollisionFeedback,
  LevelDefinition,
} from '../game/types';

interface GameBoardProps {
  level: LevelDefinition;
  tiles: ArrowTile[];
  theme: ChapterTheme;
  hintTileId: string | null;
  collision: CollisionFeedback | null;
  selectedTileId: string | null;
  boardKey: number;
  onTileActivate: (
    tile: ArrowTile,
    centerX: number,
    centerY: number
  ) => void;
}

export function GameBoard({
  level,
  tiles,
  theme,
  hintTileId,
  collision,
  selectedTileId,
  boardKey,
  onTileActivate,
}: GameBoardProps) {
  const containerRef = useRef<HTMLDivElement | null>(null);
  const [cellPx, setCellPx] = useState(56);
  const [stoneTexError, setStoneTexError] = useState(false);

  const gapPx = level.gridCols >= 9 ? 5 : level.gridCols >= 7 ? 6 : 8;
  const boardPadPx = level.gridCols >= 8 ? 14 : 18;

  // Dynamically size cells to fill the available playfield comfortably while keeping >= 85% clear
  useEffect(() => {
    const computeSize = () => {
      const vw = window.innerWidth;
      const vh = window.innerHeight;
      // Reserve comfortable perimeter breathing room for HUD & exit glide visibility
      const availW = Math.min(vw - 44, 680);
      const availH = Math.min(vh - 176, 620);

      const maxCellW =
        (availW - boardPadPx * 2 - gapPx * (level.gridCols - 1)) / level.gridCols;
      const maxCellH =
        (availH - boardPadPx * 2 - gapPx * (level.gridRows - 1)) / level.gridRows;

      const raw = Math.floor(Math.min(maxCellW, maxCellH));
      const clamped = Math.max(34, Math.min(raw, level.gridCols <= 5 ? 72 : 60));
      setCellPx(clamped);
    };

    computeSize();
    window.addEventListener('resize', computeSize);
    return () => window.removeEventListener('resize', computeSize);
  }, [level.gridRows, level.gridCols, gapPx, boardPadPx]);

  const tileMap = useMemo(() => {
    const map = new Map<string, ArrowTile>();
    for (const t of tiles) {
      map.set(`${t.row},${t.col}`, t);
    }
    return map;
  }, [tiles]);

  const gridWidth =
    level.gridCols * cellPx + (level.gridCols - 1) * gapPx;
  const gridHeight =
    level.gridRows * cellPx + (level.gridRows - 1) * gapPx;

  const boardNudgeStyle = useMemo(() => {
    if (!collision) return undefined;
    const nudgeAmt = 5;
    const nx =
      collision.dir === 'RIGHT'
        ? nudgeAmt
        : collision.dir === 'LEFT'
        ? -nudgeAmt
        : 0;
    const ny =
      collision.dir === 'DOWN'
        ? nudgeAmt
        : collision.dir === 'UP'
        ? -nudgeAmt
        : 0;
    return {
      '--nudge-x': `${nx}px`,
      '--nudge-y': `${ny}px`,
    } as React.CSSProperties;
  }, [collision]);

  // Compute collision sightline coordinates inside the grid so the player instantly sees what blocked them
  const collisionLine = useMemo(() => {
    if (!collision) return null;
    const x1 = collision.sourceCol * (cellPx + gapPx) + cellPx / 2;
    const y1 = collision.sourceRow * (cellPx + gapPx) + cellPx / 2;
    const x2 = collision.blockerCol * (cellPx + gapPx) + cellPx / 2;
    const y2 = collision.blockerRow * (cellPx + gapPx) + cellPx / 2;
    return { x1, y1, x2, y2 };
  }, [collision, cellPx, gapPx]);

  const iconSizeClass =
    cellPx >= 60 ? 'w-7 h-7' : cellPx >= 48 ? 'w-6 h-6' : 'w-5 h-5';
  const tileRadius = cellPx >= 56 ? 14 : cellPx >= 44 ? 11 : 9;

  return (
    <div
      ref={containerRef}
      className="relative flex items-center justify-center select-none"
    >
      {/* Tactile honed stone puzzle tray */}
      <div
        key={collision ? `nudge-${collision.timestamp}` : `tray-${boardKey}`}
        className={`relative rounded-[26px] transition-colors duration-500 ${
          collision ? 'animate-board-nudge' : ''
        }`}
        style={{
          padding: `${boardPadPx}px`,
          backgroundColor: theme.boardBg,
          border: `1px solid ${theme.boardBorder}`,
          boxShadow: theme.isDark
            ? '0 22px 54px rgba(0, 0, 0, 0.45), inset 0 1px 0 rgba(255, 255, 255, 0.06)'
            : '0 22px 54px rgba(22, 40, 42, 0.085), inset 0 1px 0 rgba(255, 255, 255, 0.85)',
          ...boardNudgeStyle,
        }}
      >
        {/* Subtle honed stone materiality texture overlay */}
        {!stoneTexError && (
          <img
            src="/src/assets/images/vane_stone_texture_1796126164024.jpg"
            alt=""
            aria-hidden="true"
            referrerPolicy="no-referrer"
            onError={() => setStoneTexError(true)}
            className="pointer-events-none absolute inset-0 h-full w-full object-cover rounded-[26px]"
            style={{
              opacity: theme.isDark ? 0.05 : 0.14,
              mixBlendMode: theme.isDark ? 'screen' : 'multiply',
            }}
          />
        )}

        {/* Inner grid coordinate space (overflow-visible so arrows glide gracefully out past the tray edge) */}
        <div
          className="relative"
          style={{
            width: `${gridWidth}px`,
            height: `${gridHeight}px`,
          }}
        >
          {/* Recessed silhouette slots showing the handcrafted pattern geometry */}
          {level.pattern.map((rowStr, r) =>
            Array.from(rowStr).map((ch, c) => {
              if (ch !== '#') return null;
              const left = c * (cellPx + gapPx);
              const top = r * (cellPx + gapPx);
              return (
                <div
                  key={`slot-${r}-${c}`}
                  aria-hidden="true"
                  className="absolute transition-colors duration-300"
                  style={{
                    left: `${left}px`,
                    top: `${top}px`,
                    width: `${cellPx}px`,
                    height: `${cellPx}px`,
                    borderRadius: `${tileRadius}px`,
                    backgroundColor: theme.cellSlotBg,
                    boxShadow: theme.isDark
                      ? 'inset 0 1px 3px rgba(0,0,0,0.38)'
                      : 'inset 0 1px 2px rgba(22,40,42,0.06)',
                  }}
                />
              );
            })
          )}

          {/* Brief collision sightline showing which tile blocked the path */}
          {collisionLine && (
            <svg
              aria-hidden="true"
              className="pointer-events-none absolute inset-0 z-10 overflow-visible"
              width={gridWidth}
              height={gridHeight}
            >
              <line
                x1={collisionLine.x1}
                y1={collisionLine.y1}
                x2={collisionLine.x2}
                y2={collisionLine.y2}
                stroke={theme.danger}
                strokeWidth="2.5"
                strokeLinecap="round"
                strokeDasharray="4 5"
                opacity="0.72"
              />
              <circle
                cx={collisionLine.x2}
                cy={collisionLine.y2}
                r={cellPx * 0.34}
                fill="none"
                stroke={theme.danger}
                strokeWidth="2"
                opacity="0.55"
              />
            </svg>
          )}

          {/* Sculpted interactive porcelain arrow tiles */}
          {tiles.map((tile, idx) => {
            if (tile.status === 'ESCAPED') return null;

            const left = tile.col * (cellPx + gapPx);
            const top = tile.row * (cellPx + gapPx);
            const style = theme.dirStyles[tile.dir];
            const isHinted = hintTileId === tile.id && tile.status === 'IDLE';
            const isSelected =
              selectedTileId === tile.id && tile.status === 'IDLE';
            const isBlocker = collision?.blockerId === tile.id;
            const isBumping = tile.status === 'BUMPING';
            const isEscaping = tile.status === 'ESCAPING';

            const stepSpan = cellPx + gapPx;
            let tx = 0;
            let ty = 0;

            if (isEscaping) {
              const travel = (tile.exitCells + 1.4) * stepSpan;
              if (tile.dir === 'UP') ty = -travel;
              if (tile.dir === 'DOWN') ty = travel;
              if (tile.dir === 'LEFT') tx = -travel;
              if (tile.dir === 'RIGHT') tx = travel;
            } else if (isBumping) {
              // Nudge cleanly toward the blocking tile (capped nicely so it feels elastic and readable)
              const bumpDist = Math.max(
                cellPx * 0.24,
                Math.min(tile.bumpCells * stepSpan - cellPx * 0.65, stepSpan * 0.72)
              );
              if (tile.dir === 'UP') ty = -bumpDist;
              if (tile.dir === 'DOWN') ty = bumpDist;
              if (tile.dir === 'LEFT') tx = -bumpDist;
              if (tile.dir === 'RIGHT') tx = bumpDist;
            }

            const enterDelayMs = Math.min(idx * 14, 240);

            return (
              <div
                key={`${boardKey}-${tile.id}`}
                className="absolute animate-tile-enter"
                style={{
                  left: `${left}px`,
                  top: `${top}px`,
                  width: `${cellPx}px`,
                  height: `${cellPx}px`,
                  animationDelay: `${enterDelayMs}ms`,
                  zIndex: isEscaping ? 40 : isBumping ? 30 : isHinted ? 20 : 15,
                  pointerEvents: isEscaping ? 'none' : 'auto',
                }}
              >
                {/* Gentle breathing hint halo */}
                {isHinted && (
                  <div
                    aria-hidden="true"
                    className="pointer-events-none absolute -inset-1.5 animate-hint-halo"
                    style={{
                      borderRadius: `${tileRadius + 5}px`,
                      border: `2.5px solid ${theme.hintGlow}`,
                      boxShadow: `0 0 18px ${theme.hintGlow}55`,
                    }}
                  />
                )}

                <button
                  type="button"
                  data-tile-id={tile.id}
                  onClick={(e) => {
                    if (tile.status !== 'IDLE') return;
                    const rect = e.currentTarget.getBoundingClientRect();
                    onTileActivate(
                      tile,
                      rect.left + rect.width / 2,
                      rect.top + rect.height / 2
                    );
                  }}
                  aria-label={`Row ${tile.row + 1}, Column ${tile.col + 1}, arrow pointing ${tile.dir.toLowerCase()}`}
                  className={`group relative w-full h-full flex items-center justify-center cursor-pointer active:scale-[0.93] focus-visible:outline-none ${
                    isBlocker ? 'animate-blocker-recoil' : ''
                  }`}
                  style={{
                    borderRadius: `${tileRadius}px`,
                    backgroundColor: style.bg,
                    border: `1.5px solid ${
                      isBumping || isBlocker
                        ? theme.danger
                        : isSelected
                        ? theme.accent
                        : isHinted
                        ? theme.hintGlow
                        : style.border
                    }`,
                    boxShadow: isSelected
                      ? `0 0 0 2.5px ${theme.accent}44, ${style.shadow}`
                      : isBumping || isBlocker
                      ? `0 0 0 2.5px ${theme.danger}38, ${style.shadow}`
                      : style.shadow,
                    transform: `translate3d(${tx}px, ${ty}px, 0) scale(${
                      isEscaping ? 0.88 : 1
                    })`,
                    opacity: isEscaping ? 0 : 1,
                    transitionProperty: 'transform, opacity, background-color, border-color, box-shadow',
                    transitionDuration: isEscaping
                      ? '350ms'
                      : isBumping
                      ? '135ms'
                      : '160ms',
                    transitionTimingFunction: isEscaping
                      ? 'cubic-bezier(0.22, 1, 0.36, 1)'
                      : 'cubic-bezier(0.16, 1, 0.3, 1)',
                  }}
                >
                  {/* Subtle top porcelain sheen bevel */}
                  <span
                    aria-hidden="true"
                    className="pointer-events-none absolute inset-x-1.5 top-1 h-[1.5px] rounded-full"
                    style={{
                      backgroundColor: theme.isDark
                        ? 'rgba(255,255,255,0.12)'
                        : 'rgba(255,255,255,0.9)',
                    }}
                  />

                  <ArrowGlyph
                    dir={tile.dir}
                    color={isBumping ? theme.danger : style.icon}
                    className={`${iconSizeClass} transition-transform duration-150 group-hover:scale-110`}
                  />
                </button>
              </div>
            );
          })}
        </div>
      </div>

      {/* Hidden map reference ensures stable memo usage */}
      <span className="sr-only">{tileMap.size} tiles</span>
    </div>
  );
}
