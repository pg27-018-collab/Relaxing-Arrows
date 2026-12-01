import {
  Layers,
  Lightbulb,
  Pause,
  RotateCcw,
  Smartphone,
  Volume2,
  VolumeX,
} from 'lucide-react';
import { PetalLifeIcon } from './Icons';
import type { ChapterTheme, LevelDefinition } from '../game/types';

interface GameHudProps {
  level: LevelDefinition;
  theme: ChapterTheme;
  lives: number;
  maxLives: number;
  lastLostLifeIndex: number | null;
  clearedCount: number;
  totalCount: number;
  hintsLeft: number;
  flowStreak: number;
  musicEnabled: boolean;
  sfxEnabled: boolean;
  hapticsEnabled: boolean;
  onOpenChapters: () => void;
  onRequestHint: () => void;
  onRestart: () => void;
  onToggleAudio: () => void;
  onToggleHaptics: () => void;
  onPause: () => void;
}

export function GameHud({
  level,
  theme,
  lives,
  maxLives,
  lastLostLifeIndex,
  clearedCount,
  totalCount,
  hintsLeft,
  flowStreak,
  musicEnabled,
  sfxEnabled,
  hapticsEnabled,
  onOpenChapters,
  onRequestHint,
  onRestart,
  onToggleAudio,
  onToggleHaptics,
  onPause,
}: GameHudProps) {
  const audioOn = musicEnabled || sfxEnabled;
  const pct = totalCount > 0 ? Math.round((clearedCount / totalCount) * 100) : 0;

  const btnBase = theme.isDark
    ? 'bg-white/[0.07] hover:bg-white/[0.14] text-[#E6F1F2] border-white/[0.11]'
    : 'bg-white/75 hover:bg-white text-[#1A3033] border-[#16282A]/10';

  return (
    <>
      {/* Top perimeter HUD (pointer-events-none wrapper so board space remains fully unobstructed) */}
      <header className="pointer-events-none fixed top-0 inset-x-0 z-30 flex items-center justify-between gap-3 px-4 py-3.5 sm:px-8 sm:py-5">
        {/* Left cluster: Chapters & Level identity */}
        <div className="pointer-events-auto flex items-center gap-3 min-w-0">
          <button
            type="button"
            onClick={onOpenChapters}
            aria-label="Open chapters and level select"
            title="Chapters"
            className={`h-10 w-10 rounded-xl border flex items-center justify-center transition-all duration-150 cursor-pointer shrink-0 focus-visible:outline-2 focus-visible:outline-offset-2 ${btnBase}`}
          >
            <Layers className="w-[18px] h-[18px]" />
          </button>

          <div className="min-w-0">
            <div className="flex items-baseline gap-2 min-w-0">
              <span
                className="font-mono-tabular text-xs font-semibold shrink-0"
                style={{ color: theme.accent }}
              >
                {String(level.id).padStart(2, '0')}
              </span>
              <h2
                className="font-display text-base sm:text-lg font-medium truncate leading-tight"
                style={{ color: theme.textPrimary }}
              >
                {level.name}
              </h2>
            </div>
            <div
              className="hidden sm:flex items-center gap-1.5 text-xs mt-0.5"
              style={{ color: theme.textMuted }}
            >
              <span>
                Chapter {theme.roman} · {theme.name}
              </span>
              <span aria-hidden="true">·</span>
              <span>{level.difficulty}</span>
            </div>
          </div>
        </div>

        {/* Center cluster: 3 Lives porcelain hearts + tabular numeric readout */}
        <div
          className="pointer-events-auto flex items-center gap-2.5 px-3.5 py-2 rounded-xl border transition-colors duration-300 shrink-0"
          style={{
            backgroundColor: theme.isDark
              ? 'rgba(255,255,255,0.06)'
              : 'rgba(255,255,255,0.78)',
            borderColor:
              lives === 1
                ? `${theme.danger}66`
                : theme.isDark
                ? 'rgba(255,255,255,0.1)'
                : 'rgba(22,40,42,0.1)',
          }}
          aria-label={`Lives remaining: ${lives} of ${maxLives}`}
        >
          <div className="flex items-center gap-1">
            {Array.from({ length: maxLives }, (_, idx) => {
              const alive = idx < lives;
              return (
                <PetalLifeIcon
                  key={idx}
                  alive={alive}
                  justLost={lastLostLifeIndex === idx}
                  aliveColor={lives === 1 ? theme.danger : theme.accent}
                  spentColor={theme.textMuted}
                />
              );
            })}
          </div>
          <span
            className="font-mono-tabular text-xs font-semibold whitespace-nowrap"
            style={{ color: lives === 1 ? theme.danger : theme.textPrimary }}
          >
            {lives}/{maxLives}
          </span>
        </div>

        {/* Right cluster: Hint, Restart, Audio, Haptics, Pause */}
        <div className="pointer-events-auto flex items-center gap-1.5 sm:gap-2 shrink-0">
          <button
            type="button"
            onClick={onRequestHint}
            disabled={hintsLeft <= 0}
            aria-label={`Use calm hint (${hintsLeft} remaining)`}
            title="Hint (H)"
            className={`h-10 px-3 rounded-xl border inline-flex items-center gap-1.5 text-xs sm:text-sm font-medium transition-all duration-150 whitespace-nowrap shrink-0 focus-visible:outline-2 focus-visible:outline-offset-2 ${
              hintsLeft <= 0
                ? 'opacity-40 cursor-not-allowed'
                : 'cursor-pointer active:scale-95'
            } ${btnBase}`}
          >
            <Lightbulb
              className="w-4 h-4"
              style={{ color: hintsLeft > 0 ? theme.accent : undefined }}
            />
            <span className="hidden sm:inline">Hint</span>
            <span className="font-mono-tabular text-xs opacity-75">
              {hintsLeft}
            </span>
          </button>

          <button
            type="button"
            onClick={onRestart}
            aria-label="Restart level"
            title="Restart (R)"
            className={`h-10 w-10 rounded-xl border flex items-center justify-center transition-all duration-150 cursor-pointer active:scale-95 shrink-0 focus-visible:outline-2 focus-visible:outline-offset-2 ${btnBase}`}
          >
            <RotateCcw className="w-[17px] h-[17px]" />
          </button>

          <button
            type="button"
            onClick={onToggleAudio}
            aria-label={audioOn ? 'Mute audio' : 'Unmute audio'}
            title={audioOn ? 'Mute Audio (M)' : 'Unmute Audio (M)'}
            className={`hidden sm:flex h-10 w-10 rounded-xl border items-center justify-center transition-all duration-150 cursor-pointer active:scale-95 shrink-0 focus-visible:outline-2 focus-visible:outline-offset-2 ${btnBase}`}
          >
            {audioOn ? (
              <Volume2 className="w-[17px] h-[17px]" style={{ color: theme.accent }} />
            ) : (
              <VolumeX className="w-[17px] h-[17px] opacity-60" />
            )}
          </button>

          <button
            type="button"
            onClick={onToggleHaptics}
            aria-label={hapticsEnabled ? 'Disable haptic feedback' : 'Enable haptic feedback'}
            title={hapticsEnabled ? 'Haptics On' : 'Haptics Off'}
            className={`hidden md:flex h-10 w-10 rounded-xl border items-center justify-center transition-all duration-150 cursor-pointer active:scale-95 shrink-0 focus-visible:outline-2 focus-visible:outline-offset-2 ${btnBase}`}
          >
            <Smartphone
              className="w-[17px] h-[17px]"
              style={{
                color: hapticsEnabled ? theme.accent : undefined,
                opacity: hapticsEnabled ? 1 : 0.45,
              }}
            />
          </button>

          <button
            type="button"
            onClick={onPause}
            aria-label="Pause and settings"
            title="Pause (Esc)"
            className={`h-10 w-10 rounded-xl border flex items-center justify-center transition-all duration-150 cursor-pointer active:scale-95 shrink-0 focus-visible:outline-2 focus-visible:outline-offset-2 ${btnBase}`}
          >
            <Pause className="w-[17px] h-[17px]" />
          </button>
        </div>
      </header>

      {/* Bottom slim serene progress & gentle flow status */}
      <footer className="pointer-events-none fixed bottom-0 inset-x-0 z-30 flex flex-col items-center px-6 pb-4 sm:pb-5">
        <div className="w-full max-w-sm flex flex-col items-center gap-2">
          <div
            className="w-full flex items-center justify-between text-xs font-medium"
            style={{ color: theme.textMuted }}
          >
            <span className="font-mono-tabular">
              {clearedCount} / {totalCount} released
            </span>
            <span>
              {flowStreak >= 3 ? (
                <span
                  className="font-mono-tabular font-semibold"
                  style={{ color: theme.accent }}
                >
                  Flow ×{flowStreak}
                </span>
              ) : level.id === 1 && clearedCount === 0 ? (
                'Tap an arrow with a clear path ahead'
              ) : (
                `${pct}%`
              )}
            </span>
          </div>

          {/* Hairline progress track */}
          <div
            className="w-full h-1 rounded-full overflow-hidden"
            style={{
              backgroundColor: theme.isDark
                ? 'rgba(255,255,255,0.1)'
                : 'rgba(22,40,42,0.09)',
            }}
          >
            <div
              className="h-full rounded-full transition-all duration-300 ease-out"
              style={{
                width: `${pct}%`,
                backgroundColor: theme.accent,
              }}
            />
          </div>
        </div>
      </footer>
    </>
  );
}
