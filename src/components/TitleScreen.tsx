import { useEffect, useState } from 'react';
import { Volume2, VolumeX, Compass, Play, Layers } from 'lucide-react';
import { ArrowGlyph, VaneBrandLockup } from './Icons';
import { audioHaptics } from '../game/audioHaptics';
import type { Direction } from '../game/types';

interface TitleScreenProps {
  currentLevelId: number;
  completedCount: number;
  totalCurated: number;
  musicEnabled: boolean;
  onToggleAudio: () => void;
  onStartPlay: () => void;
  onOpenChapters: () => void;
  onDemoEscape: (x: number, y: number, dir: Direction, color: string) => void;
}

interface MiniTile {
  id: string;
  row: number;
  col: number;
  dir: Direction;
  color: string;
  escaped: boolean;
}

const INITIAL_DEMO_TILES: MiniTile[] = [
  { id: 'd-top', row: 0, col: 1, dir: 'UP', color: '#1F6B61', escaped: false },
  { id: 'd-left', row: 1, col: 0, dir: 'LEFT', color: '#3A6B52', escaped: false },
  { id: 'd-mid', row: 1, col: 1, dir: 'UP', color: '#2A5C75', escaped: false },
  { id: 'd-right', row: 1, col: 2, dir: 'RIGHT', color: '#415572', escaped: false },
  { id: 'd-bot', row: 2, col: 1, dir: 'DOWN', color: '#2A5C75', escaped: false },
];

export function TitleScreen({
  currentLevelId,
  completedCount,
  totalCurated,
  musicEnabled,
  onToggleAudio,
  onStartPlay,
  onOpenChapters,
  onDemoEscape,
}: TitleScreenProps) {
  const [imgError, setImgError] = useState(false);
  const [demoTiles, setDemoTiles] = useState<MiniTile[]>(INITIAL_DEMO_TILES);
  const [demoBumped, setDemoBumped] = useState<string | null>(null);

  // Keyboard shortcut: Enter or Space launches straight into play
  useEffect(() => {
    const handleKey = (e: KeyboardEvent) => {
      if (e.key === 'Enter' || e.key === ' ') {
        const tag = (e.target as HTMLElement | null)?.tagName;
        if (tag === 'BUTTON') return;
        e.preventDefault();
        onStartPlay();
      }
    };
    window.addEventListener('keydown', handleKey);
    return () => window.removeEventListener('keydown', handleKey);
  }, [onStartPlay]);

  // Gently reform the interactive hero mini-pattern after all 5 arrows escape
  useEffect(() => {
    if (demoTiles.every((t) => t.escaped)) {
      const timer = window.setTimeout(() => {
        setDemoTiles(INITIAL_DEMO_TILES.map((t) => ({ ...t, escaped: false })));
      }, 950);
      return () => clearTimeout(timer);
    }
  }, [demoTiles]);

  const handleTapDemoTile = (tile: MiniTile, e: React.MouseEvent<HTMLButtonElement>) => {
    if (tile.escaped) return;
    audioHaptics.unlockAndStartAmbient(1);

    // Check if the center tile is blocked by the top tile
    const topAlive = demoTiles.some((t) => t.id === 'd-top' && !t.escaped);
    if (tile.id === 'd-mid' && topAlive) {
      audioHaptics.playBlocked();
      setDemoBumped(tile.id);
      window.setTimeout(() => setDemoBumped(null), 320);
      return;
    }

    const rect = e.currentTarget.getBoundingClientRect();
    const escapedSoFar = demoTiles.filter((t) => t.escaped).length;
    audioHaptics.playEscape(escapedSoFar);
    onDemoEscape(
      rect.left + rect.width / 2,
      rect.top + rect.height / 2,
      tile.dir,
      tile.color
    );
    setDemoTiles((prev) =>
      prev.map((t) => (t.id === tile.id ? { ...t, escaped: true } : t))
    );
  };

  const hasProgress = completedCount > 0 || currentLevelId > 1;

  return (
    <div className="relative h-full w-full overflow-hidden flex flex-col justify-between bg-[#EDF2F0] text-[#16282A]">
      {/* Atmospheric illustrated sanctuary backdrop with subtle breathing motion */}
      <div className="absolute inset-0 z-0 overflow-hidden">
        {!imgError ? (
          <img
            src="/src/assets/images/vane_title_sanctuary_1796126164022.jpg"
            alt="Serene misty river stone sanctuary at dawn"
            referrerPolicy="no-referrer"
            onError={() => setImgError(true)}
            className="h-full w-full object-cover object-bottom animate-gentle-float select-none"
          />
        ) : (
          <div
            className="h-full w-full"
            style={{
              background:
                'linear-gradient(180deg, #F5F8F6 0%, #E7F0ED 58%, #CFE0DB 100%)',
            }}
          />
        )}
        {/* Soft luminous mist scrim ensuring high text contrast over upper negative space */}
        <div
          className="absolute inset-0"
          style={{
            background:
              'linear-gradient(180deg, rgba(246,249,248,0.72) 0%, rgba(243,247,246,0.46) 52%, rgba(226,237,234,0.22) 100%)',
          }}
        />
      </div>

      {/* Minimal top-right audio toggle (unobtrusive, no navbar) */}
      <div className="relative z-30 flex items-center justify-between px-6 pt-5 sm:px-10 sm:pt-7">
        <div className="flex items-center gap-2 text-xs sm:text-[13px] text-[#3E585A] font-medium">
          <Compass className="w-4 h-4 text-[#236E64]" />
          <span>4 Chapters</span>
          <span aria-hidden="true">·</span>
          <span className="font-mono-tabular">
            {completedCount}/{totalCurated} Cleared
          </span>
        </div>

        <button
          type="button"
          onClick={() => {
            audioHaptics.playUiTap();
            onToggleAudio();
          }}
          aria-label={musicEnabled ? 'Mute ambient soundtrack' : 'Enable ambient soundtrack'}
          className="inline-flex items-center gap-2 px-3.5 py-2 rounded-xl text-xs sm:text-sm font-medium text-[#1F3A3C] bg-white/75 hover:bg-white border border-[#16282A]/10 shadow-xs transition-all duration-150 cursor-pointer whitespace-nowrap shrink-0 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#236E64]"
        >
          {musicEnabled ? (
            <>
              <Volume2 className="w-4 h-4 text-[#236E64]" />
              <span>Sound On</span>
            </>
          ) : (
            <>
              <VolumeX className="w-4 h-4 text-[#637B7D]" />
              <span>Sound Off</span>
            </>
          )}
        </button>
      </div>

      {/* Center focal composition over calm open negative space */}
      <main className="relative z-30 flex-1 flex flex-col items-center justify-center px-6 -mt-4">
        <VaneBrandLockup color="#16282A" accent="#236E64" />

        {/* Live interactive 3x3 tactile arrow preview — tap right on the title screen */}
        <div className="mt-7 mb-8 flex flex-col items-center">
          <div
            className="grid grid-cols-3 gap-2 p-2.5 rounded-2xl bg-white/65 border border-[#16282A]/10 shadow-[0_12px_32px_rgba(22,40,42,0.06)]"
            role="group"
            aria-label="Interactive arrow preview — tap an outer arrow to see it glide out"
          >
            {[0, 1, 2].map((r) =>
              [0, 1, 2].map((c) => {
                const tile = demoTiles.find((t) => t.row === r && t.col === c);
                if (!tile) {
                  return <div key={`${r}-${c}`} className="w-11 h-11 sm:w-12 sm:h-12" />;
                }

                const exitTransform =
                  tile.dir === 'UP'
                    ? 'translate3d(0, -110px, 0) scale(0.86)'
                    : tile.dir === 'DOWN'
                    ? 'translate3d(0, 110px, 0) scale(0.86)'
                    : tile.dir === 'LEFT'
                    ? 'translate3d(-110px, 0, 0) scale(0.86)'
                    : 'translate3d(110px, 0, 0) scale(0.86)';

                const isBumping = demoBumped === tile.id;

                return (
                  <button
                    key={tile.id}
                    type="button"
                    onClick={(e) => handleTapDemoTile(tile, e)}
                    aria-label={`Preview arrow pointing ${tile.dir.toLowerCase()}`}
                    className={`w-11 h-11 sm:w-12 sm:h-12 rounded-xl flex items-center justify-center bg-white border border-[#C7DDD8] shadow-[0_2px_0_#BCD4CE,0_4px_10px_rgba(22,40,42,0.06)] hover:bg-[#F3FAF8] active:scale-95 transition-all cursor-pointer focus-visible:outline-2 focus-visible:outline-[#236E64] ${
                      tile.escaped ? 'pointer-events-none' : ''
                    }`}
                    style={{
                      transform: tile.escaped
                        ? exitTransform
                        : isBumping
                        ? 'translate3d(0, -9px, 0)'
                        : 'translate3d(0, 0, 0)',
                      opacity: tile.escaped ? 0 : 1,
                      transitionDuration: tile.escaped ? '340ms' : '160ms',
                      transitionTimingFunction: 'cubic-bezier(0.22, 1, 0.36, 1)',
                    }}
                  >
                    <ArrowGlyph dir={tile.dir} color={tile.color} className="w-5 h-5" />
                  </button>
                );
              })
            )}
          </div>
          <p className="mt-2.5 text-xs text-[#456062]">
            Tap an unblocked arrow above to try it
          </p>
        </div>

        {/* Single primary CTA + quiet secondary Chapters trigger */}
        <div className="flex flex-wrap items-center justify-center gap-3">
          <button
            type="button"
            onClick={() => {
              audioHaptics.unlockAndStartAmbient(1);
              audioHaptics.playUiTap();
              onStartPlay();
            }}
            className="inline-flex items-center justify-center gap-2.5 px-7 py-3.5 rounded-xl bg-[#236E64] hover:bg-[#1B5951] active:scale-[0.98] text-white text-[15px] font-semibold shadow-[0_8px_24px_rgba(35,110,100,0.28)] transition-all duration-150 cursor-pointer whitespace-nowrap shrink-0 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#236E64]"
          >
            <Play className="w-4 h-4 fill-current" />
            <span>
              {hasProgress ? `Continue · Level ${currentLevelId}` : 'Begin Journey'}
            </span>
          </button>

          <button
            type="button"
            onClick={() => {
              audioHaptics.unlockAndStartAmbient(1);
              audioHaptics.playUiTap();
              onOpenChapters();
            }}
            className="inline-flex items-center justify-center gap-2 px-5 py-3.5 rounded-xl bg-white/80 hover:bg-white active:scale-[0.98] text-[#1C3436] text-[15px] font-medium border border-[#16282A]/12 shadow-xs transition-all duration-150 cursor-pointer whitespace-nowrap shrink-0 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#236E64]"
          >
            <Layers className="w-4 h-4 text-[#236E64]" />
            <span>Chapters</span>
          </button>
        </div>
      </main>

      {/* Single flat control-hint line at bottom */}
      <footer className="relative z-30 pb-5 px-6 text-center">
        <p className="text-xs sm:text-[13px] text-[#263E40]/80 font-medium tracking-wide">
          Click or Tap arrows to release · 3 lives per level · Arrow Keys + Space · H Hint · Esc Pause
        </p>
      </footer>
    </div>
  );
}
