import type { DifficultyTier, LevelDefinition } from './types';

function makeLevel(
  id: number,
  name: string,
  chapterId: number,
  difficulty: DifficultyTier,
  dependencyBias: number,
  inwardBias: number,
  seed: number,
  pattern: string[]
): LevelDefinition {
  const gridRows = pattern.length;
  const gridCols = pattern[0]?.length ?? 0;
  let tileCount = 0;
  for (const row of pattern) {
    for (const ch of row) {
      if (ch === '#') tileCount++;
    }
  }
  return {
    id,
    name,
    chapterId,
    difficulty,
    dependencyBias,
    inwardBias,
    seed,
    pattern,
    gridRows,
    gridCols,
    tileCount,
  };
}

export const CURATED_LEVELS: LevelDefinition[] = [
  // =========================================================================
  // CHAPTER I — MORNING MIST (Gentle, intuitive, welcoming ramp)
  // =========================================================================
  makeLevel(1, 'First Ripple', 1, 'Gentle', 0.08, 0.1, 101, [
    '.#.',
    '###',
    '.#.',
  ]),
  makeLevel(2, 'Four Winds', 1, 'Gentle', 0.16, 0.18, 204, [
    '.##.',
    '####',
    '####',
    '.##.',
  ]),
  makeLevel(3, 'Pebble Diamond', 1, 'Gentle', 0.24, 0.24, 307, [
    '..#..',
    '.###.',
    '#####',
    '.###.',
    '..#..',
  ]),
  makeLevel(4, 'Bamboo Gate', 1, 'Gentle', 0.32, 0.3, 412, [
    '#####',
    '.#.#.',
    '.#.#.',
    '##.##',
    '.#.#.',
  ]),
  makeLevel(5, 'Morning Bloom', 1, 'Gentle', 0.38, 0.35, 519, [
    '.#.#.',
    '#####',
    '.###.',
    '#####',
    '.#.#.',
  ]),
  makeLevel(6, 'Paper Lantern', 1, 'Gentle', 0.44, 0.4, 623, [
    '..#..',
    '.###.',
    '#####',
    '#####',
    '.###.',
    '..#..',
  ]),

  // =========================================================================
  // CHAPTER II — SEA GLASS (Balanced, 2-4 step unlocking chains)
  // =========================================================================
  makeLevel(7, 'Tide Pools', 2, 'Balanced', 0.5, 0.44, 731, [
    '.##...',
    '####..',
    '.##.##',
    '##.##.',
    '..####',
    '...##.',
  ]),
  makeLevel(8, 'Stepping Stones', 2, 'Balanced', 0.55, 0.48, 839, [
    '###...',
    '####..',
    '.####.',
    '..####',
    '...###',
    '....##',
  ]),
  makeLevel(9, 'Harbor Arch', 2, 'Balanced', 0.6, 0.52, 947, [
    '.####.',
    '######',
    '##..##',
    '##..##',
    '##..##',
    '######',
  ]),
  makeLevel(10, 'Shell Spiral', 2, 'Balanced', 0.64, 0.56, 1051, [
    '.#####',
    '##...#',
    '#.##.#',
    '#.#..#',
    '#.####',
    '###...',
  ]),
  makeLevel(11, 'Compass Rose', 2, 'Balanced', 0.68, 0.6, 1163, [
    '...#...',
    '..###..',
    '.##.##.',
    '#######',
    '.##.##.',
    '..###..',
    '...#...',
  ]),
  makeLevel(12, 'Koi Weave', 2, 'Balanced', 0.72, 0.62, 1277, [
    '.####.',
    '######',
    '######',
    '######',
    '######',
    '.####.',
  ]),

  // =========================================================================
  // CHAPTER III — MOSS COURTYARD (Intricate, deeper multi-axis corridors)
  // =========================================================================
  makeLevel(13, 'Garden Lattice', 3, 'Intricate', 0.74, 0.64, 1381, [
    '#.#.#.#',
    '.#####.',
    '#######',
    '.#####.',
    '#######',
    '.#####.',
    '#.#.#.#',
  ]),
  makeLevel(14, 'Stone Pagoda', 3, 'Intricate', 0.77, 0.68, 1489, [
    '...#...',
    '..###..',
    '.#####.',
    '..###..',
    '.#####.',
    '#######',
    '..###..',
  ]),
  makeLevel(15, 'Dragonfly', 3, 'Intricate', 0.8, 0.7, 1597, [
    '##...##',
    '###.###',
    '.#####.',
    '..###..',
    '.#####.',
    '###.###',
    '...#...',
  ]),
  makeLevel(16, 'Willow Canopy', 3, 'Intricate', 0.82, 0.72, 1709, [
    '.#####.',
    '#######',
    '##.#.##',
    '##.#.##',
    '#.###.#',
    '#..#..#',
    '..###..',
  ]),
  makeLevel(17, 'Concentric Ring', 3, 'Intricate', 0.85, 0.75, 1811, [
    '.#####.',
    '#######',
    '##...##',
    '##.#.##',
    '##...##',
    '#######',
    '.#####.',
  ]),
  makeLevel(18, 'Moss Labyrinth', 3, 'Intricate', 0.87, 0.78, 1933, [
    '.######.',
    '##.##.##',
    '########',
    '.##..##.',
    '.##..##.',
    '########',
    '##.##.##',
    '.######.',
  ]),

  // =========================================================================
  // CHAPTER IV — TWILIGHT PORCELAIN (Master, dense symmetrical mandalas)
  // =========================================================================
  makeLevel(19, 'Crescent Moon', 4, 'Master', 0.88, 0.8, 2053, [
    '..####..',
    '.#####..',
    '####....',
    '###..#..',
    '###.###.',
    '####.#..',
    '.#####..',
    '..####..',
  ]),
  makeLevel(20, 'Starlight Weave', 4, 'Master', 0.9, 0.82, 2179, [
    '..####..',
    '.######.',
    '########',
    '###..###',
    '###..###',
    '########',
    '.######.',
    '..####..',
  ]),
  makeLevel(21, 'Crane Wings', 4, 'Master', 0.91, 0.84, 2293, [
    '#.......#',
    '##..#..##',
    '###.#.###',
    '.#######.',
    '..#####..',
    '.#######.',
    '###.#.###',
    '..#.#.#..',
    '....#....',
  ]),
  makeLevel(22, 'Night Lotus', 4, 'Master', 0.93, 0.86, 2411, [
    '....#....',
    '..#####..',
    '.#######.',
    '.##.#.##.',
    '#########',
    '.##.#.##.',
    '.#######.',
    '..#####..',
    '....#....',
  ]),
  makeLevel(23, 'Celestial Clock', 4, 'Master', 0.94, 0.88, 2539, [
    '..#####..',
    '.#######.',
    '###.#.###',
    '##.###.##',
    '####.####',
    '##.###.##',
    '###.#.###',
    '.#######.',
    '..#####..',
  ]),
  makeLevel(24, 'Grand Sanctuary', 4, 'Master', 0.96, 0.9, 2677, [
    '..#####..',
    '.#######.',
    '#########',
    '###.#.###',
    '#########',
    '###.#.###',
    '#########',
    '.#######.',
    '..#####..',
  ]),
];

const ENDLESS_NAMES = [
  'Silent Drift',
  'Cloud Lattice',
  'Moonlit Reed',
  'Glass Pavilion',
  'Wind Chime',
  'Quiet Current',
  'Rain Terrace',
  'Cedar Loom',
  'Mist Horizon',
  'Still Water',
];

function mulberry32(seed: number) {
  let t = seed >>> 0;
  return () => {
    t += 0x6d2b79f5;
    let r = Math.imul(t ^ (t >>> 15), 1 | t);
    r ^= r + Math.imul(r ^ (r >>> 7), 61 | r);
    return ((r ^ (r >>> 14)) >>> 0) / 4294967296;
  };
}

/**
 * Generates an infinite progression of serene, 4-way symmetrical patterns beyond Level 24.
 */
export function getLevelDefinition(levelId: number): LevelDefinition {
  const curated = CURATED_LEVELS.find((l) => l.id === levelId);
  if (curated) return curated;

  const extraIndex = Math.max(0, levelId - CURATED_LEVELS.length - 1);
  const rand = mulberry32(levelId * 7919 + 4241);
  const size = levelId >= 32 ? 10 : 9;
  const half = Math.ceil(size / 2);

  // Build a pleasing 4-way symmetrical grid with organic cutouts
  const grid: boolean[][] = Array.from({ length: size }, () =>
    Array.from({ length: size }, () => false)
  );

  const center = (size - 1) / 2;
  const maxDist = Math.hypot(center, center);

  for (let r = 0; r < half; r++) {
    for (let c = 0; c < half; c++) {
      const distRatio = Math.hypot(r - center, c - center) / maxDist;
      const keepProb = 0.86 - distRatio * 0.44;
      const filled = rand() < keepProb;
      const mr = size - 1 - r;
      const mc = size - 1 - c;
      grid[r][c] = filled;
      grid[r][mc] = filled;
      grid[mr][c] = filled;
      grid[mr][mc] = filled;
    }
  }

  // Ensure a healthy central presence
  const mid = Math.floor(size / 2);
  grid[mid][mid] = true;
  if (size % 2 === 0) {
    grid[mid - 1][mid - 1] = true;
    grid[mid - 1][mid] = true;
    grid[mid][mid - 1] = true;
  }

  const pattern = grid.map((row) => row.map((v) => (v ? '#' : '.')).join(''));
  const chapterId = ((extraIndex % 4) + 1);
  const name = `${ENDLESS_NAMES[extraIndex % ENDLESS_NAMES.length]} ${Math.floor(extraIndex / ENDLESS_NAMES.length) + 1}`;

  return {
    ...makeLevel(
      levelId,
      name,
      chapterId,
      'Master',
      Math.min(0.97, 0.91 + extraIndex * 0.008),
      Math.min(0.92, 0.84 + extraIndex * 0.008),
      levelId * 1009 + 17,
      pattern
    ),
    isEndless: true,
  };
}
