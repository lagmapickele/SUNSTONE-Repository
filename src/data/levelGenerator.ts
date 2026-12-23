import {
  ChapterMeta,
  DifficultyBand,
  LayoutCellCode,
  LevelConfig,
  LevelObjective,
  TileColor,
} from '../types/game';

const COLORS: TileColor[] = ['cobalt', 'amber', 'jade', 'cinnabar', 'plum'];

export const BASE_CHAPTERS: ChapterMeta[] = [
  {
    id: 1,
    name: 'Chapter 1 · Dawn Kiln',
    themeSubtitle: 'Core Matching & Special Forging',
    startLevel: 1,
    endLevel: 8,
    mechanicHighlight: 'Clusters · Line Kilns · Clay Crates · Sun-Seals',
    chestCoins: 250,
    chestGems: 20,
  },
  {
    id: 2,
    name: 'Chapter 2 · Cobalt Courtyard',
    themeSubtitle: 'Sculpted Arenas & Chain Combos',
    startLevel: 9,
    endLevel: 18,
    mechanicHighlight: 'Corner Voids · Line Kiln & Bomb Synergies',
    chestCoins: 300,
    chestGems: 25,
  },
  {
    id: 3,
    name: 'Chapter 3 · Terracotta Bastion',
    themeSubtitle: 'Basalt Pillars & Reinforced Crates',
    startLevel: 19,
    endLevel: 28,
    mechanicHighlight: 'Carved Basalt Walls · 2-HP Copper Crates',
    chestCoins: 350,
    chestGems: 25,
  },
  {
    id: 4,
    name: 'Chapter 4 · Sun-Seal Sanctuary',
    themeSubtitle: 'Volatile Ember Kegs Introduced',
    startLevel: 29,
    endLevel: 38,
    mechanicHighlight: 'Ember Kegs: Disarm for 3×3 Blast · Fuse 0 drains 1 Move',
    chestCoins: 400,
    chestGems: 30,
  },
  {
    id: 5,
    name: 'Chapter 5 · Five-Glaze Forge',
    themeSubtitle: '5-Color Precision & Twin Chambers',
    startLevel: 39,
    endLevel: 48,
    mechanicHighlight: '5 Glaze Colors · Basalt Split Bridges',
    chestCoins: 450,
    chestGems: 30,
  },
  {
    id: 6,
    name: 'Chapter 6 · Ashveil Ravine',
    themeSubtitle: 'Spreading Ash Blight Risk & Reward',
    startLevel: 49,
    endLevel: 58,
    mechanicHighlight: 'Ash Blight spreads if ignored · +120 pts when cleared',
    chestCoins: 500,
    chestGems: 35,
  },
  {
    id: 7,
    name: 'Chapter 7 · Cinnabar Foundry',
    themeSubtitle: '8×8 Arenas & Multi-Lane Chambers',
    startLevel: 59,
    endLevel: 68,
    mechanicHighlight: 'Expanded 8×8 Arenas · Cross Beam Power-Up Synergy',
    chestCoins: 550,
    chestGems: 40,
  },
  {
    id: 8,
    name: 'Chapter 8 · Jade Citadel',
    themeSubtitle: 'Fortress Moats & Keg Chains',
    startLevel: 69,
    endLevel: 78,
    mechanicHighlight: 'Chain Ember Keg Explosions Across Basalt Walls',
    chestCoins: 600,
    chestGems: 45,
  },
  {
    id: 9,
    name: 'Chapter 9 · Amber Spire',
    themeSubtitle: '5-Color Cascades & Seal Vaults',
    startLevel: 79,
    endLevel: 88,
    mechanicHighlight: 'Color Nova Synergy · High-Value Cascade Windows',
    chestCoins: 700,
    chestGems: 50,
  },
  {
    id: 10,
    name: 'Chapter 10 · Eclipse Gate',
    themeSubtitle: 'Segmented Mazes & Tight Budgets',
    startLevel: 89,
    endLevel: 98,
    mechanicHighlight: 'Segmented Basalt Corridors · Ash & Keg Combos',
    chestCoins: 800,
    chestGems: 60,
  },
  {
    id: 11,
    name: 'Chapter 11 · Artisan Summit',
    themeSubtitle: 'Mastery Finals (Levels 99–108)',
    startLevel: 99,
    endLevel: 108,
    mechanicHighlight: 'Grandmaster Arenas · Multi-Hazard Choreography',
    chestCoins: 1000,
    chestGems: 80,
  },
  {
    id: 12,
    name: 'Chapter 12 · Obsidian Rift',
    themeSubtitle: 'Split 8×8 Islands & Fuse Races',
    startLevel: 109,
    endLevel: 118,
    mechanicHighlight: '8×8 Dual-Bridge Islands · Timed Ember Keg Runs',
    chestCoins: 1100,
    chestGems: 85,
  },
  {
    id: 13,
    name: 'Chapter 13 · Cinder Cloister',
    themeSubtitle: 'Containment Puzzles & Nova Sweeps',
    startLevel: 119,
    endLevel: 128,
    mechanicHighlight: 'Ash Blight Rings · Strategic Color Nova Clears',
    chestCoins: 1200,
    chestGems: 90,
  },
  {
    id: 14,
    name: 'Chapter 14 · Crown Crucible',
    themeSubtitle: 'Cross-Beam Fortress Gauntlet',
    startLevel: 129,
    endLevel: 138,
    mechanicHighlight: 'Pillar Labyrinths · Chain-Reaction Keg Vaults',
    chestCoins: 1350,
    chestGems: 100,
  },
  {
    id: 15,
    name: 'Chapter 15 · Eternal Sunstone',
    themeSubtitle: 'Grand Finale & Endless Gateway',
    startLevel: 139,
    endLevel: 148,
    mechanicHighlight: 'All Arena Geometries · Opens Endless Rising Kiln',
    chestCoins: 1600,
    chestGems: 125,
  },
  {
    id: 16,
    name: 'Chapter 16 · Endless Rising Kiln',
    themeSubtitle: 'Continuously Expanding Frontier (Lv.149+)',
    startLevel: 149,
    endLevel: 158,
    mechanicHighlight: 'Expand infinitely with fresh procedural 8×8 arenas',
    chestCoins: 1800,
    chestGems: 140,
  },
];

// Kept for backward imports — alias to BASE_CHAPTERS
export const CHAPTERS: ChapterMeta[] = BASE_CHAPTERS;

export function getChapterMeta(chapterId: number): ChapterMeta {
  const found = BASE_CHAPTERS.find((c) => c.id === chapterId);
  if (found) return found;

  const startLevel = 9 + (chapterId - 2) * 10;
  const endLevel = startLevel + 9;
  const endlessThemes = [
    'Endless Basalt Crucible',
    'Endless Ember Vaults',
    'Endless Ash Labyrinth',
    'Endless Prism Spire',
    'Endless Solstice Arena',
  ];
  return {
    id: chapterId,
    name: `Chapter ${chapterId} · ${endlessThemes[chapterId % endlessThemes.length]}`,
    themeSubtitle: `Endless Horizon (Levels ${startLevel}–${endLevel})`,
    startLevel,
    endLevel,
    mechanicHighlight: 'Dynamic 8×8 Arenas · Ember Kegs · Ash Blight · Basalt Walls',
    chestCoins: 1600 + (chapterId - 15) * 150,
    chestGems: 120 + (chapterId - 15) * 15,
  };
}

export function buildChaptersForLevels(levels: LevelConfig[]): ChapterMeta[] {
  const maxChapter = levels.reduce((m, l) => (l.isCustom ? m : Math.max(m, l.chapterId)), 16);
  const result: ChapterMeta[] = [];
  for (let ch = 1; ch <= maxChapter; ch++) {
    result.push(getChapterMeta(ch));
  }
  return result;
}

// Deterministic PRNG (Mulberry32) so every generated level is 100% consistent
function mulberry32(seed: number): () => number {
  let a = seed >>> 0;
  return () => {
    a |= 0;
    a = (a + 0x6d2b79f5) | 0;
    let t = Math.imul(a ^ (a >>> 15), 1 | a);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

// 12 architectural 7x7 arenas (featuring W = Carved Basalt Walls, B = Ember Kegs, A = Ash Blight)
const STENCILS_7X7: string[][] = [
  // 0: Twin Pillars with Basalt stops
  ['X.....X', '.W1.1W.', '.S.B.S.', '..2.2..', '.S.S.S.', '.W1.1W.', 'X.....X'],
  // 1: Diamond Vault
  ['...S...', '..1S1..', '.1SCS1.', 'S.2B2.S', '.1SCS1.', '..1S1..', '...S...'],
  // 2: Courtyard Ring with Wall Cornerstones
  ['.......', '.11W11.', '.1.B.1.', '.S.2.S.', '.1...1.', '.11W11.', '.......'],
  // 3: Cross Bridge Arena
  ['XX...XX', 'X..S..X', '..1W1..', '.SSBSS.', '..1W1..', 'X..S..X', 'XX...XX'],
  // 4: Checkerboard Kiln
  ['.S...S.', '..1.1..', 'S.W2W.S', '.1.C.1.', 'S.A.A.S', '..1.1..', '.S...S.'],
  // 5: Hourglass Gate
  ['.......', '.1...1.', 'X.2W2.X', 'XX.B.XX', 'X.2W2.X', '.1...1.', '.......'],
  // 6: Sanctuary Core
  ['X.S.S.X', '.......', 'S.1W1.S', '..B2B..', 'S.1W1.S', '.......', 'X.S.S.X'],
  // 7: Twin Chambers Divided by Basalt Spine
  ['...W...', '.S.1.S.', '.1.B.1.', '...W...', '.1.A.1.', '.S.1.S.', '...W...'],
  // 8: Diagonal Terraces
  ['1S.....', '.1S..B.', '..2W...', '...C...', '...W2..', '.A..S1.', '.....S1'],
  // 9: Crown Arch
  ['X..S..X', '.1SSS1.', '.W...W.', '..ABA..', '.1...1.', '..SSS..', 'X.....X'],
  // 10: Open Relief Arena
  ['X.....X', '..S.S..', '.S.B.S.', '...1...', '.S...S.', '..S.S..', 'X.....X'],
  // 11: Grand Boss Citadel
  ['S.121.S', '.1WSSW1', '1S.B.S1', '2SC2CS2', '1S.A.S1', '.1WSSW1', 'S.121.S'],
];

// 10 expanded 8x8 architectural arenas for Chapters 7–16+
const STENCILS_8X8: string[][] = [
  // 0: Dual Bridge Canyon
  [
    'X......X',
    '.1.SS.1.',
    '..W..W..',
    '.S.BB.S.',
    '.S.22.S.',
    '..W..W..',
    '.1.AA.1.',
    'X......X',
  ],
  // 1: Basalt Labyrinth
  [
    '..S..S..',
    '.W1..1W.',
    '.1.BB.1.',
    '..W22W..',
    '..W22W..',
    '.1.AA.1.',
    '.W1..1W.',
    '..S..S..',
  ],
  // 2: Sunken Courtyard Moat
  [
    'XX....XX',
    'X.SSSS.X',
    '..1WW1..',
    '.S.BC.S.',
    '.S.CB.S.',
    '..1WW1..',
    'X.A..A.X',
    'XX....XX',
  ],
  // 3: Spiral Kiln Lanes
  [
    '....W...',
    '.1S.W.B.',
    '.1..W.2.',
    '..WWWW..',
    '..A..A..',
    '.2.W..1.',
    '.B.W.S1.',
    '...W....',
  ],
  // 4: Ember Core Fortress
  [
    'X..SS..X',
    '.1.22.1.',
    '.W.BB.W.',
    'S.1CC1.S',
    'S.1AA1.S',
    '.W.22.W.',
    '.1.SS.1.',
    'X..SS..X',
  ],
  // 5: Split Monolith Islands
  [
    '...XX...',
    '.S.11.S.',
    '.B.WW.B.',
    '.1....1.',
    '.1....1.',
    '.A.WW.A.',
    '.S.22.S.',
    '...XX...',
  ],
  // 6: Terrace Cascades
  [
    '1S....S1',
    '.W1..1W.',
    '..B..A..',
    '..S22S..',
    '..S22S..',
    '..A..B..',
    '.W1..1W.',
    '1S....S1',
  ],
  // 7: Crown Vault 8x8 Boss Arena
  [
    'S.1WW1.S',
    '.1SBB S1'.replace(' ', ''),
    '1S.22.S1',
    'W.CASC.W',
    'W.CSAC.W',
    '1S.22.S1',
    '.1SBBS1.',
    'S.1WW1.S',
  ],
];

const STENCILS_6X6: string[][] = [
  ['X....X', '.1SS1.', '..22..', '..SS..', '.1..1.', 'X....X'],
  ['......', '.S11S.', '.1..1.', '.1..1.', '.S11S.', '......'],
  ['..SS..', '.1..1.', 'S.22.S', 'S.22.S', '.1..1.', '..SS..'],
  ['X....X', '..SS..', '.1CC1.', '.1SS1.', '..11..', 'X....X'],
];

const LEVEL_PREFIXES = [
  'Sunlit Kiln',
  'Cobalt Hall',
  'Ember Vault',
  'Basalt Arch',
  'Terracotta Gate',
  'Ashveil Court',
  'Obsidian Bridge',
  'Gilded Spire',
  'Sunken Chamber',
  'Crucible Keep',
];

const LEVEL_SUFFIXES = [
  'of Dawn',
  'of Sparks',
  'of Cascades',
  'of Echoes',
  'of Solstice',
  'of Embers',
  'of Mirrors',
  'of Trials',
  'of Harmony',
  'of Mastery',
];

export function generateLevelById(id: number): LevelConfig {
  const offset = id - 9;
  const chapterId = Math.floor(offset / 10) + 2; // 2..N
  const posInChapter = (offset % 10) + 1; // 1..10
  const rng = mulberry32(id * 7919 + chapterId * 101);

  let difficulty: DifficultyBand = 'Flow';
  let expectedWinRate = 74;
  if (posInChapter === 1 || posInChapter === 2 || posInChapter === 6) {
    difficulty = 'Flow';
    expectedWinRate = Math.max(58, 78 - Math.floor(chapterId * 0.8));
  } else if (posInChapter === 3 || posInChapter === 7) {
    difficulty = 'Challenge';
    expectedWinRate = Math.max(46, 64 - Math.floor(chapterId * 0.8));
  } else if (posInChapter === 4 || posInChapter === 8) {
    difficulty = 'Hard Spike';
    expectedWinRate = Math.max(30, 44 - Math.floor(chapterId * 0.6));
  } else if (posInChapter === 5 || posInChapter === 9) {
    difficulty = 'Relief';
    expectedWinRate = 85;
  } else if (posInChapter === 10) {
    difficulty = 'Boss';
    expectedWinRate = Math.max(26, 39 - Math.floor(chapterId * 0.5));
  }

  // Board geometry progression:
  // Ch.2 (start) uses 6x6/7x7, Ch.3–6 uses 7x7, Ch.7+ weaves 8x8 arenas!
  const use8x8 =
    chapterId >= 12 || (chapterId >= 7 && (difficulty === 'Boss' || posInChapter % 2 === 0));
  const use7x7 = !use8x8 && (chapterId >= 3 || posInChapter >= 5);
  const gridSize: 6 | 7 | 8 = use8x8 ? 8 : use7x7 ? 7 : 6;

  const colorCount: 4 | 5 =
    difficulty === 'Relief'
      ? 4
      : chapterId >= 5 || difficulty === 'Boss' || (chapterId >= 4 && posInChapter >= 7)
      ? 5
      : 4;

  // Select arena stencil
  let rawStencil: string[];
  if (gridSize === 6) {
    rawStencil = STENCILS_6X6[(id + posInChapter) % STENCILS_6X6.length];
  } else if (gridSize === 8) {
    if (difficulty === 'Boss') {
      rawStencil = STENCILS_8X8[7];
    } else {
      rawStencil = STENCILS_8X8[(id * 3 + chapterId) % 7];
    }
  } else if (difficulty === 'Relief') {
    rawStencil = STENCILS_7X7[10];
  } else if (difficulty === 'Boss') {
    rawStencil = STENCILS_7X7[11];
  } else {
    rawStencil = STENCILS_7X7[(id * 3 + chapterId) % 10];
  }

  // Progressive feature gating so mechanics introduce cleanly across chapters:
  // - Basalt Walls ('W') enter from Chapter 3+
  // - Ember Kegs ('B') enter from Chapter 4+ (Level 29+)
  // - Ash Blight ('A') enters from Chapter 6+ (Level 49+)
  const layout: LayoutCellCode[][] = rawStencil.map((row) =>
    row.split('').map((ch) => {
      const code = ch as LayoutCellCode;
      if (difficulty === 'Relief') {
        if (code === '2' || code === 'C' || code === 'A') return 'S';
        if (code === 'W') return '.';
        if (code === 'B' && chapterId < 6) return '.';
        return code;
      }
      if (chapterId <= 2 && (code === '2' || code === 'W')) return '1';
      if (chapterId < 4 && code === 'B') return '1';
      if (chapterId < 6 && code === 'A') return 'S';
      if (chapterId >= 7 && code === '1' && rng() < 0.32) return '2';
      if (chapterId >= 4 && code === 'S' && difficulty === 'Hard Spike' && rng() < 0.22) return 'C';
      return code;
    })
  );

  // Count actual obstacles in layout so objectives are 100% achievable
  let crateCount = 0;
  let sealCount = 0;
  let kegCount = 0;
  let ashCount = 0;

  layout.forEach((row) =>
    row.forEach((cell) => {
      if (cell === '1' || cell === '2' || cell === 'C') crateCount += 1;
      if (cell === 'S' || cell === 'C') sealCount += 1;
      if (cell === 'B') kegCount += 1;
      if (cell === 'A') ashCount += 1;
    })
  );

  const objectives: LevelObjective[] = [];
  const primaryColor = COLORS[Math.floor(rng() * colorCount)];
  const secondaryColor =
    COLORS[(COLORS.indexOf(primaryColor) + 1 + Math.floor(rng() * (colorCount - 1))) % colorCount];

  if (kegCount > 0) {
    objectives.push({ kind: 'keg', target: kegCount });
  }
  if (ashCount > 0) {
    objectives.push({ kind: 'ash', target: ashCount });
  }
  if (crateCount > 0 && objectives.length < 3) {
    objectives.push({ kind: 'crate', target: crateCount });
  }
  if (sealCount > 0 && objectives.length < 3) {
    objectives.push({ kind: 'seal', target: sealCount });
  }

  const colorTargetBase =
    difficulty === 'Relief'
      ? 30 + Math.min(30, chapterId * 2)
      : difficulty === 'Boss'
      ? 24 + Math.min(28, chapterId * 2)
      : 18 + Math.min(24, Math.floor(chapterId * 1.4));

  if (objectives.length < 2) {
    objectives.push({ kind: 'color', color: primaryColor, target: colorTargetBase });
  }
  if (
    objectives.length < 2 ||
    (chapterId >= 7 && (difficulty === 'Boss' || difficulty === 'Hard Spike') && objectives.length < 3)
  ) {
    objectives.push({
      kind: 'color',
      color: objectives.some((o) => o.color === primaryColor) ? secondaryColor : primaryColor,
      target: Math.max(16, colorTargetBase - 4),
    });
  }

  // Calibrated move budget factoring in Risk-Reward Ember Kegs & Ash Blight
  const obstacleEffort =
    crateCount * 0.6 + sealCount * 0.5 + kegCount * 0.8 + ashCount * 0.85;
  const baseMoves = Math.round(15 + obstacleEffort * 0.55 + (colorCount === 5 ? 3 : 0) + (gridSize === 8 ? 2 : 0));
  const movesAdjust =
    difficulty === 'Relief'
      ? 3
      : difficulty === 'Flow'
      ? 2
      : difficulty === 'Challenge'
      ? 0
      : difficulty === 'Hard Spike'
      ? -1
      : 0; // Boss
  const moves = Math.max(15, Math.min(32, baseMoves + movesAdjust));

  const targetScore =
    Math.round((2400 + chapterId * 240 + (difficulty === 'Boss' ? 950 : 0)) / 100) * 100;
  const starThresholds: [number, number, number] = [
    targetScore,
    Math.round((targetScore * 1.55) / 100) * 100,
    Math.round((targetScore * 2.2) / 100) * 100,
  ];

  const coinReward =
    difficulty === 'Boss'
      ? 280 + chapterId * 20
      : difficulty === 'Hard Spike'
      ? 190 + chapterId * 12
      : 110 + chapterId * 8;

  const prefix = LEVEL_PREFIXES[(id + chapterId) % LEVEL_PREFIXES.length];
  const suffix = LEVEL_SUFFIXES[(id * 2 + posInChapter) % LEVEL_SUFFIXES.length];
  const name =
    difficulty === 'Boss'
      ? `Ch.${chapterId} Boss: ${prefix} ${suffix}`
      : `${prefix} ${suffix}`;

  const subtitle = `Ch.${chapterId} · ${difficulty} · ${gridSize}×${gridSize} (${colorCount} Colors)`;

  let ftueTip: string | undefined;
  if (kegCount > 0 && chapterId === 4 && posInChapter === 1) {
    ftueTip =
      'New Risk/Reward Hazard: Detonate Ember Kegs before their fuse hits 0 for a free 3×3 blast! Expired kegs drain 1 move.';
  } else if (ashCount > 0 && chapterId === 6 && posInChapter === 1) {
    ftueTip =
      'New Spreading Hazard: Ash Blight spreads if ignored on a turn — clear it quickly for +120 bonus score each!';
  } else if (difficulty === 'Boss') {
    ftueTip = `Chapter ${chapterId} Boss: Pair Cross Beam & Color Nova power-ups with Ember Kegs for huge chains.`;
  } else if (difficulty === 'Hard Spike') {
    ftueTip =
      'Hard Spike: Detonating Ember Kegs early clears surrounding Crates & Ash without spending extra moves.';
  } else if (difficulty === 'Relief') {
    ftueTip = 'Relief Level: Wide 4-color layout — great for charging your Win Streak & 3-Star score!';
  }

  return {
    id,
    chapterId,
    name,
    subtitle,
    difficulty,
    gridSize,
    colorCount,
    moves,
    targetScore,
    starThresholds,
    objectives,
    coinReward,
    expectedWinRate,
    ftueTip,
    layout,
  };
}

/**
 * Generates initial 150 progressive levels (Levels 9 through 158)
 * across Chapters 2..16 (for 158 total out-of-the-box levels).
 */
export function generateHundredAdditionalLevels(): LevelConfig[] {
  const generated: LevelConfig[] = [];
  for (let id = 9; id <= 158; id++) {
    generated.push(generateLevelById(id));
  }
  return generated;
}

/**
 * Generates the next 10 deterministic levels on demand so players can expand endlessly!
 */
export function generateNextChapterLevels(currentMaxLevelId: number, count = 10): LevelConfig[] {
  const nextLevels: LevelConfig[] = [];
  for (let i = 1; i <= count; i++) {
    nextLevels.push(generateLevelById(currentMaxLevelId + i));
  }
  return nextLevels;
}
