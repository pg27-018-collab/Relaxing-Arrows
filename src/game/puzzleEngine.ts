import type { ArrowTile, Direction, LevelDefinition } from './types';

export const DIRECTIONS: Direction[] = ['UP', 'DOWN', 'LEFT', 'RIGHT'];

export const DIR_DELTAS: Record<Direction, { dr: number; dc: number }> = {
  UP: { dr: -1, dc: 0 },
  DOWN: { dr: 1, dc: 0 },
  LEFT: { dr: 0, dc: -1 },
  RIGHT: { dr: 0, dc: 1 },
};

function mulberry32(seed: number) {
  let t = seed >>> 0;
  return () => {
    t += 0x6d2b79f5;
    let r = Math.imul(t ^ (t >>> 15), 1 | t);
    r ^= r + Math.imul(r ^ (r >>> 7), 61 | r);
    return ((r ^ (r >>> 14)) >>> 0) / 4294967296;
  };
}

function cellKey(r: number, c: number): string {
  return `${r},${c}`;
}

export interface MoveEvaluation {
  clear: boolean;
  exitCells: number;
  blockerId?: string;
  blockerRow?: number;
  blockerCol?: number;
  stepsToBlocker?: number;
}

/**
 * Computes distance in cells from (r, c) in direction dir to exit the grid completely.
 */
export function computeExitCells(
  row: number,
  col: number,
  dir: Direction,
  rows: number,
  cols: number
): number {
  switch (dir) {
    case 'UP':
      return row + 2;
    case 'DOWN':
      return rows - row + 1;
    case 'LEFT':
      return col + 2;
    case 'RIGHT':
      return cols - col + 1;
  }
}

/**
 * Generates a 100% mathematically solvable arrow puzzle filling the exact silhouette of `level.pattern`.
 *
 * Uses Forward-Peeling Construction:
 * Start with all silhouette cells in `remaining`. Repeatedly select a cell `p` and a direction `d`
 * whose ray intersects NO cell currently in `remaining`. Assign `p`'s direction to `d` and peel `p`
 * from `remaining`.
 *
 * Because every peeled arrow has a completely clear ray at the moment it is peeled, the exact
 * peeling order is a guaranteed valid solution! Furthermore, preferring directions whose ray passes
 * through *already-peeled* cells smoothly controls puzzle dependency depth & difficulty.
 */
export function generateLevelTiles(level: LevelDefinition): ArrowTile[] {
  const rand = mulberry32(level.seed * 31337 + level.id * 97);
  const rows = level.gridRows;
  const cols = level.gridCols;
  const centerR = (rows - 1) / 2;
  const centerC = (cols - 1) / 2;

  const remaining = new Set<string>();
  const peeled = new Map<string, { depth: number; dir: Direction }>();
  const coords = new Map<string, { row: number; col: number }>();

  for (let r = 0; r < rows; r++) {
    const line = level.pattern[r];
    for (let c = 0; c < cols; c++) {
      if (line[c] === '#') {
        const k = cellKey(r, c);
        remaining.add(k);
        coords.set(k, { row: r, col: c });
      }
    }
  }

  const assigned: Array<{ row: number; col: number; dir: Direction; depth: number }> = [];

  // Track used directions to keep visual distribution lively and balanced
  const dirUsage: Record<Direction, number> = { UP: 0, DOWN: 0, LEFT: 0, RIGHT: 0 };

  while (remaining.size > 0) {
    interface Candidate {
      key: string;
      row: number;
      col: number;
      dir: Direction;
      depth: number;
      score: number;
    }

    const candidates: Candidate[] = [];

    for (const key of remaining) {
      const { row, col } = coords.get(key)!;

      for (const dir of DIRECTIONS) {
        const { dr, dc } = DIR_DELTAS[dir];
        let rr = row + dr;
        let cc = col + dc;
        let blockedByRemaining = false;
        let peeledHits = 0;
        let maxPeeledDepth = -1;

        while (rr >= 0 && rr < rows && cc >= 0 && cc < cols) {
          const scanKey = cellKey(rr, cc);
          if (remaining.has(scanKey)) {
            blockedByRemaining = true;
            break;
          }
          const peeledInfo = peeled.get(scanKey);
          if (peeledInfo) {
            peeledHits++;
            if (peeledInfo.depth > maxPeeledDepth) {
              maxPeeledDepth = peeledInfo.depth;
            }
          }
          rr += dr;
          cc += dc;
        }

        if (blockedByRemaining) continue;

        const thisDepth = peeledHits > 0 ? maxPeeledDepth + 1 : 0;

        // Check whether this direction points toward the board interior (creates satisfying unwinds)
        const distNow = Math.hypot(row - centerR, col - centerC);
        const distNext = Math.hypot(row + dr - centerR, col + dc - centerC);
        const pointsInward = distNext < distNow;

        // Compute difficulty-scaled desirability score
        let score = rand() * 1.15;

        if (level.dependencyBias < 0.3) {
          // Gentle early levels: prefer shallow outward arrows so many are immediately free
          score += peeledHits === 0 ? 2.4 : -peeledHits * 0.8;
          if (!pointsInward) score += 0.9;
        } else {
          // Scaling difficulty: reward arrows blocked by previously peeled tiles
          const depWeight = level.dependencyBias * 3.4;
          score += Math.min(peeledHits, 3) * depWeight;
          score += Math.min(thisDepth, 6) * level.dependencyBias * 1.1;

          if (pointsInward) {
            score += level.inwardBias * 1.85;
          }
        }

        // Balance directional variety so levels never look monotonously one-directional
        const avgUsage = (assigned.length + 1) / 4;
        const imbalance = avgUsage - dirUsage[dir];
        score += Math.max(-0.9, Math.min(0.9, imbalance * 0.45));

        candidates.push({ key, row, col, dir, depth: thisDepth, score });
      }
    }

    // Sort candidates by score descending and pick from the top band for subtle natural variety
    candidates.sort((a, b) => b.score - a.score);
    const poolSize = level.dependencyBias > 0.7 ? Math.min(3, candidates.length) : Math.min(5, candidates.length);
    const chosen = candidates[Math.floor(rand() * poolSize)];

    remaining.delete(chosen.key);
    peeled.set(chosen.key, { depth: chosen.depth, dir: chosen.dir });
    dirUsage[chosen.dir]++;
    assigned.push({
      row: chosen.row,
      col: chosen.col,
      dir: chosen.dir,
      depth: chosen.depth,
    });
  }

  // Sort deterministically by grid order (row, col) for clean rendering & staggered enter animation
  assigned.sort((a, b) => (a.row !== b.row ? a.row - b.row : a.col - b.col));

  const tiles: ArrowTile[] = assigned.map((item) => ({
    id: `tile-${level.id}-${item.row}-${item.col}`,
    row: item.row,
    col: item.col,
    dir: item.dir,
    status: 'IDLE',
    exitCells: computeExitCells(item.row, item.col, item.dir, rows, cols),
    bumpCells: 0,
    depth: item.depth,
  }));

  return tiles;
}

/**
 * Evaluates tapping a specific arrow tile given the current board state.
 * Only tiles in 'IDLE' or 'BUMPING' status still physically occupy their cell.
 */
export function evaluateTileMove(
  tiles: ArrowTile[],
  tileId: string,
  gridRows: number,
  gridCols: number
): MoveEvaluation {
  const tile = tiles.find((t) => t.id === tileId);
  if (!tile) {
    return { clear: false, exitCells: 0 };
  }

  const occupied = new Map<string, ArrowTile>();
  for (const t of tiles) {
    if (t.status === 'IDLE' || t.status === 'BUMPING') {
      occupied.set(cellKey(t.row, t.col), t);
    }
  }

  const { dr, dc } = DIR_DELTAS[tile.dir];
  let step = 1;
  let rr = tile.row + dr;
  let cc = tile.col + dc;

  while (rr >= 0 && rr < gridRows && cc >= 0 && cc < gridCols) {
    const blocker = occupied.get(cellKey(rr, cc));
    if (blocker) {
      return {
        clear: false,
        exitCells: tile.exitCells,
        blockerId: blocker.id,
        blockerRow: blocker.row,
        blockerCol: blocker.col,
        stepsToBlocker: step,
      };
    }
    rr += dr;
    cc += dc;
    step++;
  }

  return {
    clear: true,
    exitCells: computeExitCells(tile.row, tile.col, tile.dir, gridRows, gridCols),
  };
}

/**
 * Returns all currently unblocked (free to escape) tile IDs.
 */
export function getFreeTileIds(
  tiles: ArrowTile[],
  gridRows: number,
  gridCols: number
): string[] {
  const freeIds: string[] = [];
  for (const tile of tiles) {
    if (tile.status !== 'IDLE') continue;
    const res = evaluateTileMove(tiles, tile.id, gridRows, gridCols);
    if (res.clear) {
      freeIds.push(tile.id);
    }
  }
  return freeIds;
}

/**
 * Selects the smartest calm hint: picks a free tile that unlocks the largest number of blocked tiles!
 */
export function pickBestHintTileId(
  tiles: ArrowTile[],
  gridRows: number,
  gridCols: number
): string | null {
  const freeIds = getFreeTileIds(tiles, gridRows, gridCols);
  if (freeIds.length === 0) return null;

  let bestId = freeIds[0];
  let bestUnlocks = -1;

  for (const candidateId of freeIds) {
    const simulated = tiles.map((t) =>
      t.id === candidateId ? { ...t, status: 'ESCAPED' as const } : t
    );
    const nextFreeCount = getFreeTileIds(simulated, gridRows, gridCols).length;
    if (nextFreeCount > bestUnlocks) {
      bestUnlocks = nextFreeCount;
      bestId = candidateId;
    }
  }

  return bestId;
}

/**
 * Verifies 100% solvability for any generated tile set (used as a safety invariant).
 */
export function verifySolvable(
  tiles: ArrowTile[],
  gridRows: number,
  gridCols: number
): boolean {
  let active = tiles.map((t) => ({ ...t }));
  while (active.length > 0) {
    const free = getFreeTileIds(active, gridRows, gridCols);
    if (free.length === 0) return false;
    const freeSet = new Set(free);
    active = active.filter((t) => !freeSet.has(t.id));
  }
  return true;
}
