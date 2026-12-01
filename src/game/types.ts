export type Direction = 'UP' | 'DOWN' | 'LEFT' | 'RIGHT';

export type GameState =
  | 'TITLE_MENU'
  | 'PLAYING'
  | 'PAUSED'
  | 'LEVEL_COMPLETE'
  | 'GAME_OVER'
  | 'LEVEL_SELECT';

export type DifficultyTier = 'Gentle' | 'Balanced' | 'Intricate' | 'Master';

export interface ArrowTile {
  id: string;
  row: number;
  col: number;
  dir: Direction;
  status: 'IDLE' | 'ESCAPING' | 'ESCAPED' | 'BUMPING';
  /** Distance in grid cells to travel when escaping off the board */
  exitCells: number;
  /** Target offset in grid cells when colliding into a blocker */
  bumpCells: number;
  /** Dependency depth computed during generation (0 = immediately free at level start) */
  depth: number;
}

export interface DirectionStyle {
  bg: string;
  hoverBg: string;
  border: string;
  icon: string;
  shadow: string;
  particle: string;
}

export interface ChapterTheme {
  id: number;
  roman: string;
  name: string;
  subtitle: string;
  isDark: boolean;
  canvasBg: string;
  canvasGradient: string;
  boardBg: string;
  boardBorder: string;
  cellSlotBg: string;
  textPrimary: string;
  textMuted: string;
  accent: string;
  accentHover: string;
  accentText: string;
  danger: string;
  hintGlow: string;
  particleColors: string[];
  /** Chord progression frequencies in Hz for the ambient soundtrack */
  chords: number[][];
  /** Pentatonic scale frequencies in Hz for escape chimes */
  scale: number[];
  dirStyles: Record<Direction, DirectionStyle>;
}

export interface LevelDefinition {
  id: number;
  name: string;
  chapterId: number;
  difficulty: DifficultyTier;
  /** 0.0 (very open/easy) to 0.96 (deep interlocking chains) */
  dependencyBias: number;
  /** 0.0 to 1.0 preference for inward-facing arrows that require clearing opposite corridors */
  inwardBias: number;
  seed: number;
  /** '#' = arrow cell, '.' = empty cell */
  pattern: string[];
  gridRows: number;
  gridCols: number;
  tileCount: number;
  isEndless?: boolean;
}

export interface LevelProgress {
  completed: boolean;
  bestLives: number;
  bestMoves: number;
  perfect: boolean;
}

export interface SavedGameData {
  highestUnlocked: number;
  currentLevelId: number;
  unlockAll: boolean;
  progress: Record<number, LevelProgress>;
  musicEnabled: boolean;
  sfxEnabled: boolean;
  hapticsEnabled: boolean;
}

export interface CollisionFeedback {
  sourceId: string;
  blockerId: string;
  sourceRow: number;
  sourceCol: number;
  blockerRow: number;
  blockerCol: number;
  dir: Direction;
  timestamp: number;
}

export const CHAPTER_THEMES: Record<number, ChapterTheme> = {
  1: {
    id: 1,
    roman: 'I',
    name: 'Morning Mist',
    subtitle: 'Open corridors & calm river stones',
    isDark: false,
    canvasBg: '#EAF0EE',
    canvasGradient: 'radial-gradient(circle at 50% 35%, #F5F9F7 0%, #E6EEEC 65%, #DCE6E3 100%)',
    boardBg: 'rgba(255, 255, 255, 0.78)',
    boardBorder: 'rgba(25, 56, 54, 0.12)',
    cellSlotBg: 'rgba(25, 56, 54, 0.045)',
    textPrimary: '#16282A',
    textMuted: '#4B6466',
    accent: '#236E64',
    accentHover: '#1B5951',
    accentText: '#FFFFFF',
    danger: '#C2554A',
    hintGlow: '#2A9D8F',
    particleColors: ['#236E64', '#4B9A8E', '#7AB8AE', '#3B6F84'],
    chords: [
      [130.81, 196.0, 246.94, 293.66], // Cmaj9
      [174.61, 220.0, 261.63, 329.63], // Fmaj7
      [110.0, 164.81, 246.94, 261.63], // Am9
      [196.0, 246.94, 293.66, 329.63], // G6
    ],
    scale: [523.25, 587.33, 659.25, 783.99, 880.0, 1046.5, 1174.66, 1318.51],
    dirStyles: {
      UP: {
        bg: '#FFFFFF',
        hoverBg: '#F4FAF8',
        border: '#C7DDD8',
        icon: '#1F6B61',
        shadow: '0 3px 0 #BCD4CE, 0 6px 14px rgba(22, 40, 42, 0.07)',
        particle: '#236E64',
      },
      DOWN: {
        bg: '#F8FBFA',
        hoverBg: '#EDF5F7',
        border: '#C6D7E0',
        icon: '#2A5C75',
        shadow: '0 3px 0 #BACCD6, 0 6px 14px rgba(22, 40, 42, 0.07)',
        particle: '#2A5C75',
      },
      LEFT: {
        bg: '#FAFBF9',
        hoverBg: '#F0F6F1',
        border: '#CBDAC8',
        icon: '#3A6B52',
        shadow: '0 3px 0 #BFCEBC, 0 6px 14px rgba(22, 40, 42, 0.07)',
        particle: '#3A6B52',
      },
      RIGHT: {
        bg: '#FBFBF9',
        hoverBg: '#F2F3F7',
        border: '#CDD2DE',
        icon: '#415572',
        shadow: '0 3px 0 #C1C7D4, 0 6px 14px rgba(22, 40, 42, 0.07)',
        particle: '#415572',
      },
    },
  },
  2: {
    id: 2,
    roman: 'II',
    name: 'Sea Glass',
    subtitle: 'Interlocking tides & layered pathways',
    isDark: false,
    canvasBg: '#E7EFF4',
    canvasGradient: 'radial-gradient(circle at 50% 30%, #F4F8FB 0%, #E3ECF3 65%, #D6E3EC 100%)',
    boardBg: 'rgba(255, 255, 255, 0.8)',
    boardBorder: 'rgba(24, 48, 72, 0.13)',
    cellSlotBg: 'rgba(24, 48, 72, 0.048)',
    textPrimary: '#162433',
    textMuted: '#4A6076',
    accent: '#235F82',
    accentHover: '#1A4B69',
    accentText: '#FFFFFF',
    danger: '#BF4E47',
    hintGlow: '#2F87B3',
    particleColors: ['#235F82', '#3F84A8', '#569796', '#72A9C4'],
    chords: [
      [146.83, 220.0, 277.18, 329.63], // Dmaj9
      [196.0, 246.94, 293.66, 369.99], // Gmaj7
      [123.47, 185.0, 220.0, 293.66], // Bm7
      [164.81, 246.94, 293.66, 369.99], // Em9
    ],
    scale: [587.33, 659.25, 739.99, 880.0, 987.77, 1174.66, 1318.51, 1479.98],
    dirStyles: {
      UP: {
        bg: '#FFFFFF',
        hoverBg: '#F1F8FC',
        border: '#C1D8E6',
        icon: '#1E5B7D',
        shadow: '0 3px 0 #B3CEE0, 0 6px 14px rgba(22, 36, 51, 0.07)',
        particle: '#1E5B7D',
      },
      DOWN: {
        bg: '#F8FBFC',
        hoverBg: '#ECF6F7',
        border: '#BFDCDB',
        icon: '#1F6A6D',
        shadow: '0 3px 0 #B1D1D0, 0 6px 14px rgba(22, 36, 51, 0.07)',
        particle: '#1F6A6D',
      },
      LEFT: {
        bg: '#F9FAFD',
        hoverBg: '#EEF1FA',
        border: '#C8CEE3',
        icon: '#3D4F7C',
        shadow: '0 3px 0 #B9C1DA, 0 6px 14px rgba(22, 36, 51, 0.07)',
        particle: '#3D4F7C',
      },
      RIGHT: {
        bg: '#FAFBFD',
        hoverBg: '#EFF5F9',
        border: '#C6D4DF',
        icon: '#2F5469',
        shadow: '0 3px 0 #B8C8D4, 0 6px 14px rgba(22, 36, 51, 0.07)',
        particle: '#2F5469',
      },
    },
  },
  3: {
    id: 3,
    roman: 'III',
    name: 'Moss Courtyard',
    subtitle: 'Woven stone terraces & deeper chains',
    isDark: false,
    canvasBg: '#EAEFE8',
    canvasGradient: 'radial-gradient(circle at 50% 35%, #F5F8F3 0%, #E6EDE4 65%, #D9E4D6 100%)',
    boardBg: 'rgba(255, 255, 255, 0.8)',
    boardBorder: 'rgba(30, 54, 38, 0.13)',
    cellSlotBg: 'rgba(30, 54, 38, 0.048)',
    textPrimary: '#1A2B20',
    textMuted: '#4D6555',
    accent: '#2F6B4B',
    accentHover: '#23543A',
    accentText: '#FFFFFF',
    danger: '#C15044',
    hintGlow: '#3E8F64',
    particleColors: ['#2F6B4B', '#4D8B67', '#71A37F', '#396E6C'],
    chords: [
      [174.61, 220.0, 261.63, 329.63], // Fmaj7
      [130.81, 196.0, 246.94, 329.63], // Cmaj7
      [146.83, 220.0, 261.63, 329.63], // Dm9
      [196.0, 261.63, 293.66, 392.0], // Gsus4
    ],
    scale: [523.25, 587.33, 698.46, 783.99, 880.0, 1046.5, 1174.66, 1396.91],
    dirStyles: {
      UP: {
        bg: '#FFFFFF',
        hoverBg: '#F2F9F4',
        border: '#C4DBC9',
        icon: '#2B6746',
        shadow: '0 3px 0 #B6D0BC, 0 6px 14px rgba(26, 43, 32, 0.07)',
        particle: '#2B6746',
      },
      DOWN: {
        bg: '#F8FBF9',
        hoverBg: '#ECF6F3',
        border: '#C1DAD5',
        icon: '#246662',
        shadow: '0 3px 0 #B3CFCA, 0 6px 14px rgba(26, 43, 32, 0.07)',
        particle: '#246662',
      },
      LEFT: {
        bg: '#FAFBF7',
        hoverBg: '#F2F5EC',
        border: '#CFD9BE',
        icon: '#4F6936',
        shadow: '0 3px 0 #C1CCAE, 0 6px 14px rgba(26, 43, 32, 0.07)',
        particle: '#4F6936',
      },
      RIGHT: {
        bg: '#F9FBF9',
        hoverBg: '#EEF4F0',
        border: '#C7D6CE',
        icon: '#36584B',
        shadow: '0 3px 0 #B9CAC1, 0 6px 14px rgba(26, 43, 32, 0.07)',
        particle: '#36584B',
      },
    },
  },
  4: {
    id: 4,
    roman: 'IV',
    name: 'Twilight Porcelain',
    subtitle: 'Quiet dusk mandalas & master weaves',
    isDark: true,
    canvasBg: '#111A22',
    canvasGradient: 'radial-gradient(circle at 50% 30%, #1B2834 0%, #121C25 65%, #0C131A 100%)',
    boardBg: 'rgba(24, 36, 48, 0.88)',
    boardBorder: 'rgba(155, 206, 200, 0.14)',
    cellSlotBg: 'rgba(155, 206, 200, 0.05)',
    textPrimary: '#ECF3F4',
    textMuted: '#98B0B8',
    accent: '#68C2B0',
    accentHover: '#7FD1C0',
    accentText: '#0E1A1E',
    danger: '#E8746B',
    hintGlow: '#7ADBC7',
    particleColors: ['#68C2B0', '#7AB4D6', '#98D4B8', '#B8C6E8'],
    chords: [
      [110.0, 164.81, 196.0, 246.94], // Am9
      [130.81, 196.0, 246.94, 293.66], // Cmaj9
      [174.61, 220.0, 261.63, 329.63], // Fmaj7
      [146.83, 220.0, 261.63, 329.63], // Dm9
    ],
    scale: [440.0, 523.25, 587.33, 659.25, 783.99, 880.0, 1046.5, 1174.66],
    dirStyles: {
      UP: {
        bg: '#1E2E3B',
        hoverBg: '#253948',
        border: '#345463',
        icon: '#76D4C2',
        shadow: '0 3px 0 #0D171F, 0 6px 16px rgba(0, 0, 0, 0.34)',
        particle: '#76D4C2',
      },
      DOWN: {
        bg: '#1D2B3A',
        hoverBg: '#243547',
        border: '#354F6B',
        icon: '#7DBCE3',
        shadow: '0 3px 0 #0D151F, 0 6px 16px rgba(0, 0, 0, 0.34)',
        particle: '#7DBCE3',
      },
      LEFT: {
        bg: '#1E3034',
        hoverBg: '#253B40',
        border: '#365858',
        icon: '#94D9B0',
        shadow: '0 3px 0 #0E181A, 0 6px 16px rgba(0, 0, 0, 0.34)',
        particle: '#94D9B0',
      },
      RIGHT: {
        bg: '#232B3C',
        hoverBg: '#2B354A',
        border: '#3E4B69',
        icon: '#B1C2ED',
        shadow: '0 3px 0 #10141F, 0 6px 16px rgba(0, 0, 0, 0.34)',
        particle: '#B1C2ED',
      },
    },
  },
};

export function getChapterTheme(chapterId: number): ChapterTheme {
  return CHAPTER_THEMES[chapterId] ?? CHAPTER_THEMES[1];
}
