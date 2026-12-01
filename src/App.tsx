/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { AmbientCanvas, type AmbientCanvasHandle } from './components/AmbientCanvas';
import { GameBoard } from './components/GameBoard';
import { GameHud } from './components/GameHud';
import {
  ChaptersModal,
  GameOverModal,
  LevelCompleteModal,
  PauseModal,
} from './components/GameModals';
import { TitleScreen } from './components/TitleScreen';
import { audioHaptics } from './game/audioHaptics';
import { CURATED_LEVELS, getLevelDefinition } from './game/levels';
import {
  evaluateTileMove,
  generateLevelTiles,
  pickBestHintTileId,
} from './game/puzzleEngine';
import {
  getChapterTheme,
  type ArrowTile,
  type CollisionFeedback,
  type Direction,
  type GameState,
  type SavedGameData,
} from './game/types';

const STORAGE_KEY = 'vane_arrow_flow_save_v1';
const MAX_LIVES = 3;
const HINTS_PER_LEVEL = 2;

const DEFAULT_SAVE: SavedGameData = {
  highestUnlocked: 1,
  currentLevelId: 1,
  unlockAll: false,
  progress: {},
  musicEnabled: true,
  sfxEnabled: true,
  hapticsEnabled: true,
};

function loadSavedData(): SavedGameData {
  try {
    const raw = window.localStorage.getItem(STORAGE_KEY);
    if (!raw) return DEFAULT_SAVE;
    const parsed = JSON.parse(raw) as Partial<SavedGameData>;
    return {
      ...DEFAULT_SAVE,
      ...parsed,
      progress: parsed.progress ?? {},
    };
  } catch {
    return DEFAULT_SAVE;
  }
}

export default function App() {
  const [save, setSave] = useState<SavedGameData>(() => loadSavedData());
  const [gameState, setGameState] = useState<GameState>('TITLE_MENU');
  const [returnStateFromChapters, setReturnStateFromChapters] =
    useState<GameState>('TITLE_MENU');

  const [levelId, setLevelId] = useState<number>(() => save.currentLevelId || 1);
  const [boardKey, setBoardKey] = useState<number>(1);
  const [tiles, setTiles] = useState<ArrowTile[]>(() =>
    generateLevelTiles(getLevelDefinition(save.currentLevelId || 1))
  );
  const [lives, setLives] = useState<number>(MAX_LIVES);
  const [lastLostLifeIndex, setLastLostLifeIndex] = useState<number | null>(null);
  const [hintsLeft, setHintsLeft] = useState<number>(HINTS_PER_LEVEL);
  const [hintTileId, setHintTileId] = useState<string | null>(null);
  const [collision, setCollision] = useState<CollisionFeedback | null>(null);
  const [selectedTileId, setSelectedTileId] = useState<string | null>(null);
  const [movesCount, setMovesCount] = useState<number>(0);
  const [flowStreak, setFlowStreak] = useState<number>(0);
  const [peakFlow, setPeakFlow] = useState<number>(0);

  const canvasRef = useRef<AmbientCanvasHandle | null>(null);
  const timeoutsRef = useRef<number[]>([]);

  const level = useMemo(() => getLevelDefinition(levelId), [levelId]);
  const theme = useMemo(
    () => getChapterTheme(level.chapterId),
    [level.chapterId]
  );

  // Sync audio & haptics settings with engine and localStorage
  useEffect(() => {
    audioHaptics.setMusicEnabled(save.musicEnabled);
    audioHaptics.setSfxEnabled(save.sfxEnabled);
    audioHaptics.setHapticsEnabled(save.hapticsEnabled);
    try {
      window.localStorage.setItem(STORAGE_KEY, JSON.stringify(save));
    } catch {
      // Ignore storage quota errors
    }
  }, [save]);

  useEffect(() => {
    audioHaptics.setChapter(level.chapterId);
  }, [level.chapterId]);

  const clearPendingTimers = useCallback(() => {
    timeoutsRef.current.forEach((id) => window.clearTimeout(id));
    timeoutsRef.current = [];
  }, []);

  const scheduleTimeout = useCallback((fn: () => void, ms: number) => {
    const id = window.setTimeout(() => {
      timeoutsRef.current = timeoutsRef.current.filter((t) => t !== id);
      fn();
    }, ms);
    timeoutsRef.current.push(id);
  }, []);

  useEffect(() => {
    return () => {
      clearPendingTimers();
      audioHaptics.dispose();
    };
  }, [clearPendingTimers]);

  const startLevel = useCallback(
    (targetLevelId: number) => {
      clearPendingTimers();
      const targetDef = getLevelDefinition(targetLevelId);
      const freshTiles = generateLevelTiles(targetDef);

      setLevelId(targetLevelId);
      setTiles(freshTiles);
      setLives(MAX_LIVES);
      setLastLostLifeIndex(null);
      setHintsLeft(HINTS_PER_LEVEL);
      setHintTileId(null);
      setCollision(null);
      setSelectedTileId(null);
      setMovesCount(0);
      setFlowStreak(0);
      setPeakFlow(0);
      setBoardKey((k) => k + 1);
      setGameState('PLAYING');

      setSave((prev) => ({
        ...prev,
        currentLevelId: targetLevelId,
      }));

      audioHaptics.unlockAndStartAmbient(targetDef.chapterId);
    },
    [clearPendingTimers]
  );

  const handleRestartLevel = useCallback(() => {
    audioHaptics.playUiTap();
    startLevel(levelId);
  }, [levelId, startLevel]);

  const handleRequestHint = useCallback(() => {
    if (gameState !== 'PLAYING' || hintsLeft <= 0) return;
    const bestId = pickBestHintTileId(tiles, level.gridRows, level.gridCols);
    if (!bestId) return;

    audioHaptics.playHint();
    setHintTileId(bestId);
    setHintsLeft((h) => Math.max(0, h - 1));
  }, [gameState, hintsLeft, tiles, level.gridRows, level.gridCols]);

  const handleTileActivate = useCallback(
    (tile: ArrowTile, centerX: number, centerY: number) => {
      if (gameState !== 'PLAYING' || tile.status !== 'IDLE') return;
      audioHaptics.unlockAndStartAmbient(level.chapterId);

      const evaluation = evaluateTileMove(
        tiles,
        tile.id,
        level.gridRows,
        level.gridCols
      );

      if (evaluation.clear) {
        const nextStreak = flowStreak + 1;
        const nextPeak = Math.max(peakFlow, nextStreak);
        const nextMoves = movesCount + 1;

        setFlowStreak(nextStreak);
        setPeakFlow(nextPeak);
        setMovesCount(nextMoves);
        setHintTileId((prev) => (prev === tile.id ? null : prev));
        setCollision(null);

        audioHaptics.playEscape(nextStreak - 1);
        canvasRef.current?.emitEscape(
          centerX,
          centerY,
          tile.dir,
          theme.dirStyles[tile.dir].particle,
          nextStreak
        );

        // Mark tile as escaping immediately so tiles behind it unlock smoothly without lag
        const updatedTiles = tiles.map((t) =>
          t.id === tile.id
            ? {
                ...t,
                status: 'ESCAPING' as const,
                exitCells: evaluation.exitCells,
              }
            : t
        );
        setTiles(updatedTiles);

        // Move keyboard selection smoothly if selected tile just escaped
        setSelectedTileId((prev) => (prev === tile.id ? null : prev));

        const remainingIdle = updatedTiles.filter(
          (t) => t.status === 'IDLE' || t.status === 'BUMPING'
        ).length;

        // Clean up DOM node after compositor exit glide settles
        scheduleTimeout(() => {
          setTiles((curr) =>
            curr.map((t) =>
              t.id === tile.id ? { ...t, status: 'ESCAPED' as const } : t
            )
          );
        }, 360);

        if (remainingIdle === 0) {
          // Level complete!
          scheduleTimeout(() => {
            audioHaptics.playLevelComplete();
            canvasRef.current?.emitVictory(
              window.innerWidth / 2,
              window.innerHeight / 2,
              theme.particleColors
            );

            setSave((prev) => {
              const prevStat = prev.progress[level.id];
              const bestLives = Math.max(prevStat?.bestLives ?? 0, lives);
              const bestMoves = prevStat?.bestMoves
                ? Math.min(prevStat.bestMoves, nextMoves)
                : nextMoves;

              return {
                ...prev,
                highestUnlocked: Math.max(prev.highestUnlocked, level.id + 1),
                currentLevelId: level.id + 1,
                progress: {
                  ...prev.progress,
                  [level.id]: {
                    completed: true,
                    bestLives,
                    bestMoves,
                    perfect: bestLives === MAX_LIVES,
                  },
                },
              };
            });

            setGameState('LEVEL_COMPLETE');
          }, 380);
        }
      } else {
        // Blocked! Deduct 1 life, show collision recoil + sightline, reset flow streak
        const nextLives = Math.max(0, lives - 1);
        setLives(nextLives);
        setLastLostLifeIndex(nextLives);
        setFlowStreak(0);
        setMovesCount((m) => m + 1);

        audioHaptics.playBlocked();
        canvasRef.current?.emitBlocked(centerX, centerY, theme.danger);

        const bumpCells = evaluation.stepsToBlocker ?? 1;
        setTiles((curr) =>
          curr.map((t) =>
            t.id === tile.id
              ? { ...t, status: 'BUMPING' as const, bumpCells }
              : t
          )
        );

        if (
          evaluation.blockerId !== undefined &&
          evaluation.blockerRow !== undefined &&
          evaluation.blockerCol !== undefined
        ) {
          const ts = Date.now();
          setCollision({
            sourceId: tile.id,
            blockerId: evaluation.blockerId,
            sourceRow: tile.row,
            sourceCol: tile.col,
            blockerRow: evaluation.blockerRow,
            blockerCol: evaluation.blockerCol,
            dir: tile.dir,
            timestamp: ts,
          });
        }

        // Elastic bounce-back after kissing the blocker
        scheduleTimeout(() => {
          setTiles((curr) =>
            curr.map((t) =>
              t.id === tile.id && t.status === 'BUMPING'
                ? { ...t, status: 'IDLE' as const, bumpCells: 0 }
                : t
            )
          );
        }, 160);

        scheduleTimeout(() => {
          setCollision(null);
        }, 420);

        if (nextLives <= 0) {
          scheduleTimeout(() => {
            audioHaptics.playGameOver();
            setGameState('GAME_OVER');
          }, 340);
        }
      }
    },
    [
      gameState,
      level,
      tiles,
      flowStreak,
      peakFlow,
      movesCount,
      theme,
      lives,
      scheduleTimeout,
    ]
  );

  // Keyboard controls for active play (Arrow keys / WASD navigation, Space/Enter activate, H hint, R restart, M mute, Esc pause)
  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        if (gameState === 'PLAYING') {
          e.preventDefault();
          audioHaptics.playUiTap();
          setGameState('PAUSED');
        } else if (gameState === 'PAUSED') {
          e.preventDefault();
          audioHaptics.playUiTap();
          setGameState('PLAYING');
        } else if (gameState === 'LEVEL_SELECT') {
          e.preventDefault();
          audioHaptics.playUiTap();
          setGameState(returnStateFromChapters);
        }
        return;
      }

      if (gameState !== 'PLAYING') return;

      const key = e.key.toLowerCase();
      if (key === 'h') {
        e.preventDefault();
        handleRequestHint();
        return;
      }
      if (key === 'r') {
        e.preventDefault();
        handleRestartLevel();
        return;
      }
      if (key === 'm') {
        e.preventDefault();
        setSave((prev) => {
          const next = !(prev.musicEnabled || prev.sfxEnabled);
          return { ...prev, musicEnabled: next, sfxEnabled: next };
        });
        return;
      }

      const idleTiles = tiles.filter((t) => t.status === 'IDLE');
      if (idleTiles.length === 0) return;

      const moveDirMap: Record<string, { dr: number; dc: number }> = {
        arrowup: { dr: -1, dc: 0 },
        w: { dr: -1, dc: 0 },
        arrowdown: { dr: 1, dc: 0 },
        s: { dr: 1, dc: 0 },
        arrowleft: { dr: 0, dc: -1 },
        a: { dr: 0, dc: -1 },
        arrowright: { dr: 0, dc: 1 },
        d: { dr: 0, dc: 1 },
      };

      if (moveDirMap[key]) {
        e.preventDefault();
        const { dr, dc } = moveDirMap[key];
        const current = idleTiles.find((t) => t.id === selectedTileId);
        if (!current) {
          setSelectedTileId(idleTiles[0].id);
          return;
        }

        // Find nearest idle tile in the requested directional cone
        let bestTile: ArrowTile | null = null;
        let bestDist = Infinity;
        for (const candidate of idleTiles) {
          if (candidate.id === current.id) continue;
          const deltaR = candidate.row - current.row;
          const deltaC = candidate.col - current.col;
          const dot = deltaR * dr + deltaC * dc;
          if (dot <= 0) continue;
          const cross = Math.abs(deltaR * dc - deltaC * dr);
          const weighted = dot + cross * 2.2;
          if (weighted < bestDist) {
            bestDist = weighted;
            bestTile = candidate;
          }
        }
        if (bestTile) {
          setSelectedTileId(bestTile.id);
        }
        return;
      }

      if (key === ' ' || key === 'enter') {
        if (!selectedTileId) return;
        const target = idleTiles.find((t) => t.id === selectedTileId);
        if (!target) return;
        e.preventDefault();
        const el = document.querySelector<HTMLElement>(
          `[data-tile-id="${target.id}"]`
        );
        const rect = el?.getBoundingClientRect();
        handleTileActivate(
          target,
          rect ? rect.left + rect.width / 2 : window.innerWidth / 2,
          rect ? rect.top + rect.height / 2 : window.innerHeight / 2
        );
      }
    };

    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [
    gameState,
    returnStateFromChapters,
    tiles,
    selectedTileId,
    handleRequestHint,
    handleRestartLevel,
    handleTileActivate,
  ]);

  const completedCuratedCount = useMemo(
    () =>
      CURATED_LEVELS.filter((lvl) => save.progress[lvl.id]?.completed).length,
    [save.progress]
  );

  const clearedCount = useMemo(
    () =>
      tiles.filter((t) => t.status === 'ESCAPING' || t.status === 'ESCAPED')
        .length,
    [tiles]
  );

  const toggleAllAudio = useCallback(() => {
    setSave((prev) => {
      const currentlyOn = prev.musicEnabled || prev.sfxEnabled;
      const next = !currentlyOn;
      return { ...prev, musicEnabled: next, sfxEnabled: next };
    });
  }, []);

  const toggleHaptics = useCallback(() => {
    setSave((prev) => {
      const next = !prev.hapticsEnabled;
      if (next) {
        audioHaptics.setHapticsEnabled(true);
        audioHaptics.triggerHaptic('ui');
      }
      return { ...prev, hapticsEnabled: next };
    });
  }, []);

  const openChapters = useCallback(
    (fromState: GameState) => {
      audioHaptics.playUiTap();
      setReturnStateFromChapters(fromState);
      setGameState('LEVEL_SELECT');
    },
    []
  );

  const handleDemoEscape = useCallback(
    (x: number, y: number, dir: Direction, color: string) => {
      canvasRef.current?.emitEscape(x, y, dir, color, 2);
    },
    []
  );

  const isTitle =
    gameState === 'TITLE_MENU' ||
    (gameState === 'LEVEL_SELECT' && returnStateFromChapters === 'TITLE_MENU');

  return (
    <div
      className="relative h-screen w-screen overflow-hidden transition-colors duration-700"
      style={{
        backgroundColor: isTitle ? '#EDF2F0' : theme.canvasBg,
        backgroundImage: isTitle ? undefined : theme.canvasGradient,
      }}
    >
      {/* Isolated 60fps ambient mist, ripples & wind particles canvas */}
      <AmbientCanvas
        ref={canvasRef}
        isDark={!isTitle && theme.isDark}
        accentColor={isTitle ? '#236E64' : theme.accent}
      />

      {/* TITLE SCREEN */}
      {isTitle && (
        <TitleScreen
          currentLevelId={save.currentLevelId}
          completedCount={completedCuratedCount}
          totalCurated={CURATED_LEVELS.length}
          musicEnabled={save.musicEnabled || save.sfxEnabled}
          onToggleAudio={toggleAllAudio}
          onStartPlay={() => startLevel(save.currentLevelId || 1)}
          onOpenChapters={() => openChapters('TITLE_MENU')}
          onDemoEscape={handleDemoEscape}
        />
      )}

      {/* ACTIVE GAMEPLAY SHELL */}
      {!isTitle && (
        <div className="relative z-10 h-full w-full flex flex-col items-center justify-center">
          <GameHud
            level={level}
            theme={theme}
            lives={lives}
            maxLives={MAX_LIVES}
            lastLostLifeIndex={lastLostLifeIndex}
            clearedCount={clearedCount}
            totalCount={tiles.length}
            hintsLeft={hintsLeft}
            flowStreak={flowStreak}
            musicEnabled={save.musicEnabled}
            sfxEnabled={save.sfxEnabled}
            hapticsEnabled={save.hapticsEnabled}
            onOpenChapters={() => openChapters('PLAYING')}
            onRequestHint={handleRequestHint}
            onRestart={handleRestartLevel}
            onToggleAudio={() => {
              audioHaptics.playUiTap();
              toggleAllAudio();
            }}
            onToggleHaptics={toggleHaptics}
            onPause={() => {
              audioHaptics.playUiTap();
              setGameState('PAUSED');
            }}
          />

          <main className="w-full h-full flex items-center justify-center px-4 pt-16 pb-16">
            <GameBoard
              level={level}
              tiles={tiles}
              theme={theme}
              hintTileId={hintTileId}
              collision={collision}
              selectedTileId={selectedTileId}
              boardKey={boardKey}
              onTileActivate={handleTileActivate}
            />
          </main>
        </div>
      )}

      {/* LEVEL COMPLETE MODAL */}
      {gameState === 'LEVEL_COMPLETE' && (
        <LevelCompleteModal
          level={level}
          theme={theme}
          livesRemaining={lives}
          maxLives={MAX_LIVES}
          movesCount={movesCount}
          peakFlow={peakFlow}
          onNextLevel={() => {
            audioHaptics.playUiTap();
            startLevel(level.id + 1);
          }}
          onReplay={handleRestartLevel}
          onOpenChapters={() => openChapters('LEVEL_COMPLETE')}
        />
      )}

      {/* GAME OVER (OUT OF LIVES) MODAL */}
      {gameState === 'GAME_OVER' && (
        <GameOverModal
          level={level}
          theme={theme}
          clearedCount={clearedCount}
          totalCount={tiles.length}
          onRetry={handleRestartLevel}
          onOpenChapters={() => openChapters('GAME_OVER')}
        />
      )}

      {/* PAUSE & SENSORY SETTINGS MODAL */}
      {gameState === 'PAUSED' && (
        <PauseModal
          level={level}
          theme={theme}
          musicEnabled={save.musicEnabled}
          sfxEnabled={save.sfxEnabled}
          hapticsEnabled={save.hapticsEnabled}
          onToggleMusic={() =>
            setSave((prev) => ({ ...prev, musicEnabled: !prev.musicEnabled }))
          }
          onToggleSfx={() =>
            setSave((prev) => ({ ...prev, sfxEnabled: !prev.sfxEnabled }))
          }
          onToggleHaptics={toggleHaptics}
          onResume={() => {
            audioHaptics.playUiTap();
            setGameState('PLAYING');
          }}
          onRestart={handleRestartLevel}
          onOpenChapters={() => openChapters('PAUSED')}
          onReturnTitle={() => {
            audioHaptics.playUiTap();
            clearPendingTimers();
            setGameState('TITLE_MENU');
          }}
        />
      )}

      {/* CHAPTERS / LEVEL SELECT OVERLAY */}
      {gameState === 'LEVEL_SELECT' && (
        <ChaptersModal
          currentLevelId={levelId}
          highestUnlocked={save.highestUnlocked}
          unlockAll={save.unlockAll}
          progress={save.progress}
          activeTheme={isTitle ? getChapterTheme(1) : theme}
          onSelectLevel={(id) => {
            audioHaptics.playUiTap();
            startLevel(id);
          }}
          onToggleUnlockAll={() => {
            audioHaptics.playUiTap();
            setSave((prev) => ({ ...prev, unlockAll: !prev.unlockAll }));
          }}
          onClose={() => {
            audioHaptics.playUiTap();
            setGameState(returnStateFromChapters);
          }}
        />
      )}
    </div>
  );
}
