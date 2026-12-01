import { useEffect } from 'react';
import {
  ArrowRight,
  Check,
  Home,
  Infinity as InfinityIcon,
  Layers,
  Lock,
  Music,
  Play,
  RotateCcw,
  Smartphone,
  Unlock,
  Volume2,
  X,
} from 'lucide-react';
import { PatternMiniPreview, PetalLifeIcon } from './Icons';
import { CURATED_LEVELS, getLevelDefinition } from '../game/levels';
import {
  CHAPTER_THEMES,
  type ChapterTheme,
  type LevelDefinition,
  type LevelProgress,
} from '../game/types';

/* -------------------------------------------------------------------------- */
/* LEVEL COMPLETE MODAL                                                       */
/* -------------------------------------------------------------------------- */

interface LevelCompleteModalProps {
  level: LevelDefinition;
  theme: ChapterTheme;
  livesRemaining: number;
  maxLives: number;
  movesCount: number;
  peakFlow: number;
  onNextLevel: () => void;
  onReplay: () => void;
  onOpenChapters: () => void;
}

export function LevelCompleteModal({
  level,
  theme,
  livesRemaining,
  maxLives,
  movesCount,
  peakFlow,
  onNextLevel,
  onReplay,
  onOpenChapters,
}: LevelCompleteModalProps) {
  const nextLevel = getLevelDefinition(level.id + 1);
  const nextTheme = CHAPTER_THEMES[nextLevel.chapterId] ?? theme;
  const isPerfect = livesRemaining === maxLives;

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Enter' || e.key === ' ') {
        e.preventDefault();
        onNextLevel();
      }
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [onNextLevel]);

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center p-4"
      style={{
        backgroundColor: theme.isDark
          ? 'rgba(8, 14, 20, 0.72)'
          : 'rgba(22, 40, 42, 0.36)',
      }}
      role="dialog"
      aria-modal="true"
      aria-labelledby="level-clear-title"
    >
      <div
        className="animate-modal-in w-full max-w-md rounded-3xl p-7 sm:p-8 border shadow-2xl"
        style={{
          backgroundColor: theme.isDark ? '#182430' : '#FFFFFF',
          borderColor: theme.isDark
            ? 'rgba(155, 206, 200, 0.16)'
            : 'rgba(22, 40, 42, 0.1)',
          color: theme.textPrimary,
        }}
      >
        <div className="text-center">
          <p
            className="text-xs font-medium tracking-wide"
            style={{ color: theme.accent }}
          >
            {isPerfect ? 'Flawless Clearance' : 'Pattern Cleared'} · Level{' '}
            {String(level.id).padStart(2, '0')}
          </p>
          <h2
            id="level-clear-title"
            className="font-display text-3xl font-medium mt-1.5 tracking-tight"
          >
            {level.name}
          </h2>
          <p className="text-sm mt-1.5" style={{ color: theme.textMuted }}>
            Every arrow found open space.
          </p>
        </div>

        {/* Clean unboxed metrics separated by hairline dividers */}
        <div
          className="mt-6 py-4 border-y grid grid-cols-3 text-center"
          style={{
            borderColor: theme.isDark
              ? 'rgba(255,255,255,0.09)'
              : 'rgba(22,40,42,0.08)',
          }}
        >
          <div className="flex flex-col items-center">
            <span className="text-xs" style={{ color: theme.textMuted }}>
              Lives Kept
            </span>
            <div className="flex items-center gap-1 mt-1.5">
              {Array.from({ length: maxLives }, (_, i) => (
                <PetalLifeIcon
                  key={i}
                  alive={i < livesRemaining}
                  aliveColor={theme.accent}
                  spentColor={theme.textMuted}
                />
              ))}
            </div>
          </div>

          <div
            className="flex flex-col items-center border-x"
            style={{
              borderColor: theme.isDark
                ? 'rgba(255,255,255,0.09)'
                : 'rgba(22,40,42,0.08)',
            }}
          >
            <span className="text-xs" style={{ color: theme.textMuted }}>
              Releases
            </span>
            <span className="font-mono-tabular text-lg font-semibold mt-1">
              {movesCount}
            </span>
          </div>

          <div className="flex flex-col items-center">
            <span className="text-xs" style={{ color: theme.textMuted }}>
              Best Flow
            </span>
            <span className="font-mono-tabular text-lg font-semibold mt-1">
              ×{peakFlow}
            </span>
          </div>
        </div>

        {/* Next pattern preview strip */}
        <div
          className="mt-5 flex items-center gap-3.5 p-3.5 rounded-2xl"
          style={{
            backgroundColor: theme.isDark
              ? 'rgba(255,255,255,0.04)'
              : 'rgba(22,40,42,0.035)',
          }}
        >
          <PatternMiniPreview
            pattern={nextLevel.pattern}
            fillColor={nextTheme.accent}
            emptyColor={theme.textMuted}
            size={42}
          />
          <div className="min-w-0 flex-1">
            <div className="text-xs" style={{ color: theme.textMuted }}>
              Up Next · Level {String(nextLevel.id).padStart(2, '0')}
            </div>
            <div className="font-display text-base font-medium truncate">
              {nextLevel.name}
            </div>
            <div className="text-xs" style={{ color: theme.textMuted }}>
              {nextLevel.difficulty} · {nextLevel.tileCount} arrows
            </div>
          </div>
        </div>

        {/* Actions */}
        <div className="mt-6 flex flex-col gap-2.5">
          <button
            type="button"
            onClick={onNextLevel}
            className="w-full py-3.5 px-5 rounded-xl font-semibold text-[15px] inline-flex items-center justify-center gap-2 transition-all duration-150 cursor-pointer active:scale-[0.98] whitespace-nowrap"
            style={{
              backgroundColor: theme.accent,
              color: theme.accentText,
            }}
          >
            <span>Next Pattern</span>
            <ArrowRight className="w-4 h-4" />
          </button>

          <div className="grid grid-cols-2 gap-2.5">
            <button
              type="button"
              onClick={onReplay}
              className="py-2.5 px-4 rounded-xl text-sm font-medium border inline-flex items-center justify-center gap-1.5 transition-colors cursor-pointer whitespace-nowrap"
              style={{
                borderColor: theme.isDark
                  ? 'rgba(255,255,255,0.12)'
                  : 'rgba(22,40,42,0.12)',
                color: theme.textPrimary,
              }}
            >
              <RotateCcw className="w-4 h-4" />
              <span>Replay</span>
            </button>

            <button
              type="button"
              onClick={onOpenChapters}
              className="py-2.5 px-4 rounded-xl text-sm font-medium border inline-flex items-center justify-center gap-1.5 transition-colors cursor-pointer whitespace-nowrap"
              style={{
                borderColor: theme.isDark
                  ? 'rgba(255,255,255,0.12)'
                  : 'rgba(22,40,42,0.12)',
                color: theme.textPrimary,
              }}
            >
              <Layers className="w-4 h-4" />
              <span>Chapters</span>
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}

/* -------------------------------------------------------------------------- */
/* GAME OVER (OUT OF LIVES) MODAL                                             */
/* -------------------------------------------------------------------------- */

interface GameOverModalProps {
  level: LevelDefinition;
  theme: ChapterTheme;
  clearedCount: number;
  totalCount: number;
  onRetry: () => void;
  onOpenChapters: () => void;
}

export function GameOverModal({
  level,
  theme,
  clearedCount,
  totalCount,
  onRetry,
  onOpenChapters,
}: GameOverModalProps) {
  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Enter' || e.key === ' ') {
        e.preventDefault();
        onRetry();
      }
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [onRetry]);

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center p-4"
      style={{
        backgroundColor: theme.isDark
          ? 'rgba(8, 14, 20, 0.74)'
          : 'rgba(22, 40, 42, 0.38)',
      }}
      role="dialog"
      aria-modal="true"
      aria-labelledby="game-over-title"
    >
      <div
        className="animate-modal-in w-full max-w-sm rounded-3xl p-7 sm:p-8 border shadow-2xl text-center"
        style={{
          backgroundColor: theme.isDark ? '#182430' : '#FFFFFF',
          borderColor: theme.isDark
            ? 'rgba(155, 206, 200, 0.16)'
            : 'rgba(22, 40, 42, 0.1)',
          color: theme.textPrimary,
        }}
      >
        <div className="flex items-center justify-center gap-1.5 mb-4">
          {[0, 1, 2].map((i) => (
            <PetalLifeIcon
              key={i}
              alive={false}
              aliveColor={theme.accent}
              spentColor={theme.danger}
            />
          ))}
        </div>

        <h2
          id="game-over-title"
          className="font-display text-2xl sm:text-3xl font-medium tracking-tight"
        >
          Out of Lives
        </h2>
        <p className="text-sm mt-2 leading-relaxed" style={{ color: theme.textMuted }}>
          Take a breath and scan the outer edges first. You released{' '}
          <span
            className="font-mono-tabular font-semibold"
            style={{ color: theme.textPrimary }}
          >
            {clearedCount} of {totalCount}
          </span>{' '}
          arrows in {level.name}.
        </p>

        <div className="mt-7 flex flex-col gap-2.5">
          <button
            type="button"
            onClick={onRetry}
            className="w-full py-3.5 px-5 rounded-xl font-semibold text-[15px] inline-flex items-center justify-center gap-2 transition-all duration-150 cursor-pointer active:scale-[0.98] whitespace-nowrap"
            style={{
              backgroundColor: theme.accent,
              color: theme.accentText,
            }}
          >
            <RotateCcw className="w-4 h-4" />
            <span>Try Again</span>
          </button>

          <button
            type="button"
            onClick={onOpenChapters}
            className="w-full py-2.5 px-4 rounded-xl text-sm font-medium border inline-flex items-center justify-center gap-1.5 transition-colors cursor-pointer whitespace-nowrap"
            style={{
              borderColor: theme.isDark
                ? 'rgba(255,255,255,0.12)'
                : 'rgba(22,40,42,0.12)',
              color: theme.textPrimary,
            }}
          >
            <Layers className="w-4 h-4" />
            <span>Choose Another Pattern</span>
          </button>
        </div>
      </div>
    </div>
  );
}

/* -------------------------------------------------------------------------- */
/* PAUSE & SETTINGS MODAL                                                     */
/* -------------------------------------------------------------------------- */

interface PauseModalProps {
  level: LevelDefinition;
  theme: ChapterTheme;
  musicEnabled: boolean;
  sfxEnabled: boolean;
  hapticsEnabled: boolean;
  onToggleMusic: () => void;
  onToggleSfx: () => void;
  onToggleHaptics: () => void;
  onResume: () => void;
  onRestart: () => void;
  onOpenChapters: () => void;
  onReturnTitle: () => void;
}

export function PauseModal({
  level,
  theme,
  musicEnabled,
  sfxEnabled,
  hapticsEnabled,
  onToggleMusic,
  onToggleSfx,
  onToggleHaptics,
  onResume,
  onRestart,
  onOpenChapters,
  onReturnTitle,
}: PauseModalProps) {
  const rowBorder = theme.isDark
    ? 'rgba(255,255,255,0.09)'
    : 'rgba(22,40,42,0.08)';

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center p-4"
      style={{
        backgroundColor: theme.isDark
          ? 'rgba(8, 14, 20, 0.72)'
          : 'rgba(22, 40, 42, 0.36)',
      }}
      role="dialog"
      aria-modal="true"
      aria-labelledby="pause-title"
    >
      <div
        className="animate-modal-in w-full max-w-sm rounded-3xl p-7 border shadow-2xl"
        style={{
          backgroundColor: theme.isDark ? '#182430' : '#FFFFFF',
          borderColor: theme.isDark
            ? 'rgba(155, 206, 200, 0.16)'
            : 'rgba(22, 40, 42, 0.1)',
          color: theme.textPrimary,
        }}
      >
        <div className="flex items-start justify-between">
          <div>
            <p className="text-xs font-medium" style={{ color: theme.accent }}>
              Paused · Level {String(level.id).padStart(2, '0')}
            </p>
            <h2
              id="pause-title"
              className="font-display text-2xl font-medium mt-0.5"
            >
              {level.name}
            </h2>
          </div>
          <button
            type="button"
            onClick={onResume}
            aria-label="Close pause menu"
            className="w-9 h-9 rounded-xl flex items-center justify-center cursor-pointer transition-opacity opacity-70 hover:opacity-100"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Audio & Haptic sensory switches */}
        <div
          className="mt-5 divide-y border-y"
          style={{ borderColor: rowBorder }}
        >
          <SettingToggleRow
            icon={<Music className="w-4 h-4" />}
            label="Ambient Soundtrack"
            enabled={musicEnabled}
            accent={theme.accent}
            textMuted={theme.textMuted}
            isDark={theme.isDark}
            onToggle={onToggleMusic}
          />
          <SettingToggleRow
            icon={<Volume2 className="w-4 h-4" />}
            label="Chime & Tactile SFX"
            enabled={sfxEnabled}
            accent={theme.accent}
            textMuted={theme.textMuted}
            isDark={theme.isDark}
            onToggle={onToggleSfx}
          />
          <SettingToggleRow
            icon={<Smartphone className="w-4 h-4" />}
            label="Haptic Feedback"
            enabled={hapticsEnabled}
            accent={theme.accent}
            textMuted={theme.textMuted}
            isDark={theme.isDark}
            onToggle={onToggleHaptics}
          />
        </div>

        {/* Primary & Secondary Actions */}
        <div className="mt-6 flex flex-col gap-2.5">
          <button
            type="button"
            onClick={onResume}
            className="w-full py-3 px-5 rounded-xl font-semibold text-[15px] inline-flex items-center justify-center gap-2 cursor-pointer active:scale-[0.98] whitespace-nowrap"
            style={{
              backgroundColor: theme.accent,
              color: theme.accentText,
            }}
          >
            <Play className="w-4 h-4 fill-current" />
            <span>Resume</span>
          </button>

          <div className="grid grid-cols-2 gap-2.5">
            <button
              type="button"
              onClick={onRestart}
              className="py-2.5 px-3 rounded-xl text-sm font-medium border inline-flex items-center justify-center gap-1.5 cursor-pointer whitespace-nowrap"
              style={{ borderColor: rowBorder }}
            >
              <RotateCcw className="w-4 h-4" />
              <span>Restart</span>
            </button>
            <button
              type="button"
              onClick={onOpenChapters}
              className="py-2.5 px-3 rounded-xl text-sm font-medium border inline-flex items-center justify-center gap-1.5 cursor-pointer whitespace-nowrap"
              style={{ borderColor: rowBorder }}
            >
              <Layers className="w-4 h-4" />
              <span>Chapters</span>
            </button>
          </div>

          <button
            type="button"
            onClick={onReturnTitle}
            className="mt-1 py-2 text-xs font-medium inline-flex items-center justify-center gap-1.5 cursor-pointer opacity-75 hover:opacity-100"
            style={{ color: theme.textMuted }}
          >
            <Home className="w-3.5 h-3.5" />
            <span>Return to Title</span>
          </button>
        </div>
      </div>
    </div>
  );
}

function SettingToggleRow({
  icon,
  label,
  enabled,
  accent,
  textMuted,
  isDark,
  onToggle,
}: {
  icon: React.ReactNode;
  label: string;
  enabled: boolean;
  accent: string;
  textMuted: string;
  isDark: boolean;
  onToggle: () => void;
}) {
  return (
    <button
      type="button"
      onClick={onToggle}
      role="switch"
      aria-checked={enabled}
      className="w-full py-3.5 flex items-center justify-between gap-3 cursor-pointer text-left"
    >
      <span className="flex items-center gap-2.5 text-sm font-medium">
        <span style={{ color: enabled ? accent : textMuted }}>{icon}</span>
        <span>{label}</span>
      </span>

      <span className="flex items-center gap-2">
        <span className="text-xs font-mono-tabular" style={{ color: textMuted }}>
          {enabled ? 'On' : 'Off'}
        </span>
        <span
          className="relative inline-flex h-5 w-9 items-center rounded-full transition-colors duration-150"
          style={{
            backgroundColor: enabled
              ? accent
              : isDark
              ? 'rgba(255,255,255,0.16)'
              : 'rgba(22,40,42,0.16)',
          }}
        >
          <span
            className="inline-block h-3.5 w-3.5 rounded-full bg-white transition-transform duration-150"
            style={{
              transform: enabled ? 'translateX(18px)' : 'translateX(3px)',
            }}
          />
        </span>
      </span>
    </button>
  );
}

/* -------------------------------------------------------------------------- */
/* CHAPTERS / LEVEL SELECT OVERLAY                                            */
/* -------------------------------------------------------------------------- */

interface ChaptersModalProps {
  currentLevelId: number;
  highestUnlocked: number;
  unlockAll: boolean;
  progress: Record<number, LevelProgress>;
  activeTheme: ChapterTheme;
  onSelectLevel: (levelId: number) => void;
  onToggleUnlockAll: () => void;
  onClose: () => void;
}

export function ChaptersModal({
  currentLevelId,
  highestUnlocked,
  unlockAll,
  progress,
  activeTheme,
  onSelectLevel,
  onToggleUnlockAll,
  onClose,
}: ChaptersModalProps) {
  const chapters = [1, 2, 3, 4];
  const nextEndlessId = Math.max(25, highestUnlocked >= 25 ? highestUnlocked : 25);

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center p-3 sm:p-6"
      style={{
        backgroundColor: activeTheme.isDark
          ? 'rgba(8, 14, 20, 0.78)'
          : 'rgba(22, 40, 42, 0.38)',
      }}
      role="dialog"
      aria-modal="true"
      aria-labelledby="chapters-title"
    >
      <div
        className="animate-modal-in w-full max-w-4xl max-h-[88vh] flex flex-col rounded-3xl border shadow-2xl overflow-hidden"
        style={{
          backgroundColor: activeTheme.isDark ? '#15202B' : '#F8FAF9',
          borderColor: activeTheme.isDark
            ? 'rgba(155, 206, 200, 0.16)'
            : 'rgba(22, 40, 42, 0.1)',
          color: activeTheme.textPrimary,
        }}
      >
        {/* Header */}
        <div
          className="flex items-center justify-between gap-4 px-6 py-5 border-b shrink-0"
          style={{
            borderColor: activeTheme.isDark
              ? 'rgba(255,255,255,0.08)'
              : 'rgba(22,40,42,0.08)',
          }}
        >
          <div>
            <h2
              id="chapters-title"
              className="font-display text-2xl font-medium tracking-tight"
            >
              Pattern Sanctuary
            </h2>
            <p className="text-xs sm:text-sm mt-0.5" style={{ color: activeTheme.textMuted }}>
              24 handcrafted patterns across 4 chapters, plus endless master weaves
            </p>
          </div>

          <div className="flex items-center gap-2 shrink-0">
            <button
              type="button"
              onClick={onToggleUnlockAll}
              className="px-3 py-2 rounded-xl text-xs font-medium border inline-flex items-center gap-1.5 cursor-pointer transition-colors whitespace-nowrap"
              style={{
                borderColor: activeTheme.isDark
                  ? 'rgba(255,255,255,0.14)'
                  : 'rgba(22,40,42,0.12)',
                color: unlockAll ? activeTheme.accent : activeTheme.textMuted,
              }}
            >
              {unlockAll ? (
                <>
                  <Unlock className="w-3.5 h-3.5" />
                  <span>All Unlocked</span>
                </>
              ) : (
                <>
                  <Lock className="w-3.5 h-3.5" />
                  <span>Unlock All</span>
                </>
              )}
            </button>

            <button
              type="button"
              onClick={onClose}
              aria-label="Close chapters"
              className="w-9 h-9 rounded-xl flex items-center justify-center cursor-pointer opacity-75 hover:opacity-100"
            >
              <X className="w-5 h-5" />
            </button>
          </div>
        </div>

        {/* Scrollable chapters list */}
        <div className="flex-1 overflow-y-auto px-6 py-6 space-y-8">
          {chapters.map((chapterId) => {
            const cTheme = CHAPTER_THEMES[chapterId];
            const levels = CURATED_LEVELS.filter((l) => l.chapterId === chapterId);
            const clearedInChapter = levels.filter((l) => progress[l.id]?.completed).length;

            return (
              <section key={chapterId}>
                <div className="flex items-baseline justify-between gap-4 mb-3.5">
                  <div>
                    <h3 className="font-display text-lg font-medium">
                      Chapter {cTheme.roman} · {cTheme.name}
                    </h3>
                    <p
                      className="text-xs mt-0.5"
                      style={{ color: activeTheme.textMuted }}
                    >
                      {cTheme.subtitle}
                    </p>
                  </div>
                  <span
                    className="font-mono-tabular text-xs shrink-0"
                    style={{ color: activeTheme.textMuted }}
                  >
                    {clearedInChapter} / {levels.length}
                  </span>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3">
                  {levels.map((lvl) => {
                    const isUnlocked = unlockAll || lvl.id <= highestUnlocked;
                    const stat = progress[lvl.id];
                    const isCurrent = lvl.id === currentLevelId;

                    return (
                      <button
                        key={lvl.id}
                        type="button"
                        disabled={!isUnlocked}
                        onClick={() => onSelectLevel(lvl.id)}
                        className={`flex items-center gap-3.5 p-3.5 rounded-2xl border text-left transition-all duration-150 ${
                          isUnlocked
                            ? 'cursor-pointer hover:-translate-y-0.5 active:scale-[0.99]'
                            : 'opacity-45 cursor-not-allowed'
                        }`}
                        style={{
                          backgroundColor: activeTheme.isDark
                            ? isCurrent
                              ? 'rgba(104, 194, 176, 0.1)'
                              : 'rgba(255,255,255,0.035)'
                            : isCurrent
                            ? '#FFFFFF'
                            : 'rgba(255,255,255,0.72)',
                          borderColor: isCurrent
                            ? cTheme.accent
                            : activeTheme.isDark
                            ? 'rgba(255,255,255,0.08)'
                            : 'rgba(22,40,42,0.09)',
                        }}
                      >
                        <PatternMiniPreview
                          pattern={lvl.pattern}
                          fillColor={isUnlocked ? cTheme.accent : activeTheme.textMuted}
                          emptyColor={activeTheme.textMuted}
                          size={44}
                        />

                        <div className="min-w-0 flex-1">
                          <div className="flex items-center justify-between gap-2">
                            <span
                              className="font-mono-tabular text-xs font-semibold"
                              style={{ color: cTheme.accent }}
                            >
                              {String(lvl.id).padStart(2, '0')}
                            </span>
                            {stat?.completed ? (
                              <span
                                className="inline-flex items-center gap-1 text-[11px] font-mono-tabular"
                                style={{ color: cTheme.accent }}
                              >
                                <Check className="w-3.5 h-3.5" />
                                {stat.bestLives}/3
                              </span>
                            ) : !isUnlocked ? (
                              <Lock className="w-3.5 h-3.5 opacity-50" />
                            ) : null}
                          </div>

                          <div className="font-medium text-sm truncate mt-0.5">
                            {lvl.name}
                          </div>
                          <div
                            className="text-xs mt-0.5"
                            style={{ color: activeTheme.textMuted }}
                          >
                            {lvl.difficulty} · {lvl.tileCount} arrows
                          </div>
                        </div>
                      </button>
                    );
                  })}
                </div>
              </section>
            );
          })}

          {/* Endless Sanctuary section for Level 25+ */}
          <section
            className="pt-5 border-t flex flex-col sm:flex-row sm:items-center justify-between gap-4"
            style={{
              borderColor: activeTheme.isDark
                ? 'rgba(255,255,255,0.09)'
                : 'rgba(22,40,42,0.09)',
            }}
          >
            <div className="flex items-start gap-3">
              <InfinityIcon
                className="w-5 h-5 mt-0.5 shrink-0"
                style={{ color: activeTheme.accent }}
              />
              <div>
                <h3 className="font-display text-lg font-medium">
                  Endless Flow · Level {nextEndlessId}+
                </h3>
                <p className="text-xs mt-0.5" style={{ color: activeTheme.textMuted }}>
                  Infinite symmetrical master patterns generated with guaranteed solvability.
                </p>
              </div>
            </div>

            <button
              type="button"
              disabled={!unlockAll && highestUnlocked < 25}
              onClick={() => onSelectLevel(nextEndlessId)}
              className={`px-4 py-2.5 rounded-xl text-sm font-medium inline-flex items-center justify-center gap-1.5 whitespace-nowrap shrink-0 transition-all ${
                unlockAll || highestUnlocked >= 25
                  ? 'cursor-pointer active:scale-95'
                  : 'opacity-45 cursor-not-allowed'
              }`}
              style={{
                backgroundColor: activeTheme.accent,
                color: activeTheme.accentText,
              }}
            >
              <span>Enter Endless Flow</span>
              <ArrowRight className="w-4 h-4" />
            </button>
          </section>
        </div>
      </div>
    </div>
  );
}
