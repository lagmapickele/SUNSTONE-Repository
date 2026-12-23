import { TILE_COLORS } from '../data/defaultConfig';
import { BoardCell, LevelConfig, SpecialType, TileColor } from '../types/game';

let nextCellUid = 1;
function makeId(): string {
  return `c_${nextCellUid++}`;
}

export function randomColor(colorCount: 4 | 5): TileColor {
  const idx = Math.floor(Math.random() * colorCount);
  return TILE_COLORS[idx];
}

export function cloneBoard(board: BoardCell[][]): BoardCell[][] {
  return board.map((row) => row.map((cell) => ({ ...cell })));
}

export function getSpecialForClusterSize(size: number): SpecialType {
  if (size >= 9) return 'prism';
  if (size >= 7) return 'bomb';
  if (size >= 5) return Math.random() < 0.5 ? 'line_h' : 'line_v';
  return 'none';
}

export function getPreviewSpecialForSize(size: number): SpecialType {
  if (size >= 9) return 'prism';
  if (size >= 7) return 'bomb';
  if (size >= 5) return 'line_h';
  return 'none';
}

const DIRS: [number, number][] = [
  [-1, 0],
  [1, 0],
  [0, -1],
  [0, 1],
];

function isMatchableTile(cell: BoardCell | undefined): cell is BoardCell {
  return Boolean(
    cell &&
      cell.kind === 'tile' &&
      cell.special === 'none' &&
      cell.color &&
      !cell.ashLocked
  );
}

export function findCluster(board: BoardCell[][], startR: number, startC: number): [number, number][] {
  const rows = board.length;
  const cols = board[0]?.length ?? 0;
  const origin = board[startR]?.[startC];
  if (!isMatchableTile(origin)) {
    return [];
  }

  const targetColor = origin.color;
  const visited = new Set<string>();
  const queue: [number, number][] = [[startR, startC]];
  const cluster: [number, number][] = [];
  visited.add(`${startR},${startC}`);

  while (queue.length > 0) {
    const [r, c] = queue.shift()!;
    cluster.push([r, c]);

    for (const [dr, dc] of DIRS) {
      const nr = r + dr;
      const nc = c + dc;
      const key = `${nr},${nc}`;
      if (nr >= 0 && nr < rows && nc >= 0 && nc < cols && !visited.has(key)) {
        const neighbor = board[nr][nc];
        if (isMatchableTile(neighbor) && neighbor.color === targetColor) {
          visited.add(key);
          queue.push([nr, nc]);
        }
      }
    }
  }

  return cluster;
}

export function hasAnyValidMove(board: BoardCell[][]): boolean {
  const rows = board.length;
  const cols = board[0]?.length ?? 0;
  for (let r = 0; r < rows; r++) {
    for (let c = 0; c < cols; c++) {
      const cell = board[r][c];
      if (cell.kind !== 'tile' || cell.ashLocked) continue;
      if (cell.special !== 'none') return true;
      if (r + 1 < rows) {
        const down = board[r + 1][c];
        if (isMatchableTile(down) && down.color === cell.color) return true;
      }
      if (c + 1 < cols) {
        const right = board[r][c + 1];
        if (isMatchableTile(right) && right.color === cell.color) return true;
      }
    }
  }
  return false;
}

export function shuffleBoard(board: BoardCell[][], colorCount: 4 | 5): BoardCell[][] {
  const next = cloneBoard(board);
  const normalCoords: [number, number][] = [];
  const colors: TileColor[] = [];

  for (let r = 0; r < next.length; r++) {
    for (let c = 0; c < next[r].length; c++) {
      const cell = next[r][c];
      if (isMatchableTile(cell) && cell.color) {
        normalCoords.push([r, c]);
        colors.push(cell.color);
      }
    }
  }

  for (let attempt = 0; attempt < 10; attempt++) {
    for (let i = colors.length - 1; i > 0; i--) {
      const j = Math.floor(Math.random() * (i + 1));
      [colors[i], colors[j]] = [colors[j], colors[i]];
    }
    normalCoords.forEach(([r, c], idx) => {
      next[r][c].color = colors[idx];
      next[r][c].isNew = true;
    });
    if (hasAnyValidMove(next)) return next;
  }

  for (let r = 0; r < next.length; r++) {
    for (let c = 0; c < next[r].length - 1; c++) {
      if (isMatchableTile(next[r][c]) && isMatchableTile(next[r][c + 1])) {
        const chosen = randomColor(colorCount);
        next[r][c].color = chosen;
        next[r][c + 1].color = chosen;
        return next;
      }
    }
  }

  return next;
}

export function createBoardFromLevel(level: LevelConfig): BoardCell[][] {
  const size = level.gridSize;
  const board: BoardCell[][] = [];

  for (let r = 0; r < size; r++) {
    const row: BoardCell[] = [];
    for (let c = 0; c < size; c++) {
      const code = level.layout[r]?.[c] ?? '.';
      if (code === 'X') {
        row.push({
          id: makeId(),
          row: r,
          col: c,
          kind: 'void',
          special: 'none',
          crateHp: 0,
          hasSeal: false,
          sealLit: false,
        });
      } else if (code === 'W') {
        row.push({
          id: makeId(),
          row: r,
          col: c,
          kind: 'wall',
          special: 'none',
          crateHp: 0,
          hasSeal: false,
          sealLit: false,
        });
      } else if (code === 'B') {
        row.push({
          id: makeId(),
          row: r,
          col: c,
          kind: 'keg',
          special: 'none',
          crateHp: 1,
          hasSeal: false,
          sealLit: false,
          kegFuse: 4,
        });
      } else if (code === '1' || code === '2' || code === 'C') {
        row.push({
          id: makeId(),
          row: r,
          col: c,
          kind: 'crate',
          special: 'none',
          crateHp: code === '2' ? 2 : 1,
          hasSeal: code === 'C',
          sealLit: false,
        });
      } else {
        row.push({
          id: makeId(),
          row: r,
          col: c,
          kind: 'tile',
          color: randomColor(level.colorCount),
          special: 'none',
          crateHp: 0,
          hasSeal: code === 'S',
          sealLit: false,
          ashLocked: code === 'A',
          isNew: true,
        });
      }
    }
    board.push(row);
  }

  if (!hasAnyValidMove(board)) {
    return shuffleBoard(board, level.colorCount);
  }
  return board;
}

/**
 * Rewards active Win Streaks with pre-forged special tiles on turn 1:
 * Streak >= 2: 1 Line Kiln
 * Streak >= 3: 1 Line Kiln + 1 Radial Bomb
 */
export function injectStreakSpecials(board: BoardCell[][], winStreak: number): BoardCell[][] {
  if (winStreak < 2) return board;
  const next = cloneBoard(board);
  const candidates: [number, number][] = [];

  for (let r = 0; r < next.length; r++) {
    for (let c = 0; c < next[r].length; c++) {
      const cell = next[r][c];
      if (isMatchableTile(cell)) {
        candidates.push([r, c]);
      }
    }
  }

  if (candidates.length === 0) return next;
  const pickRandom = () => {
    const idx = Math.floor(Math.random() * candidates.length);
    return candidates.splice(idx, 1)[0];
  };

  const [r1, c1] = pickRandom();
  next[r1][c1].special = Math.random() < 0.5 ? 'line_h' : 'line_v';
  next[r1][c1].justForged = true;

  if (winStreak >= 3 && candidates.length > 0) {
    const [r2, c2] = pickRandom();
    next[r2][c2].special = 'bomb';
    next[r2][c2].justForged = true;
  }

  return next;
}

export interface MoveResult {
  valid: boolean;
  board: BoardCell[][];
  clearedCoords: [number, number][];
  clearedColors: Record<TileColor, number>;
  cratesBroken: number;
  cratesDamaged: number;
  sealsLit: number;
  kegsDisarmed: number;
  kegsExpiredPenalty: number;
  ashCleared: number;
  ashSpreadCount: number;
  points: number;
  forgedSpecial: SpecialType;
  chainsTriggered: number;
  autoShuffled: boolean;
}

function emptyMoveResult(board: BoardCell[][]): MoveResult {
  return {
    valid: false,
    board,
    clearedCoords: [],
    clearedColors: { cobalt: 0, amber: 0, jade: 0, cinnabar: 0, plum: 0 },
    cratesBroken: 0,
    cratesDamaged: 0,
    sealsLit: 0,
    kegsDisarmed: 0,
    kegsExpiredPenalty: 0,
    ashCleared: 0,
    ashSpreadCount: 0,
    points: 0,
    forgedSpecial: 'none',
    chainsTriggered: 0,
    autoShuffled: false,
  };
}

function applyGravityAndRefill(board: BoardCell[][], colorCount: 4 | 5): BoardCell[][] {
  const size = board.length;
  const next = cloneBoard(board);

  for (let r = 0; r < size; r++) {
    for (let c = 0; c < size; c++) {
      next[r][c].isNew = false;
      next[r][c].justForged = false;
    }
  }

  for (let c = 0; c < size; c++) {
    let moved = true;
    while (moved) {
      moved = false;
      for (let r = size - 1; r > 0; r--) {
        const curr = next[r][c];
        if (curr.kind === 'tile' && !curr.color && curr.special === 'none' && !curr.ashLocked) {
          for (let above = r - 1; above >= 0; above--) {
            const src = next[above][c];
            // Walls ('wall') block column flow directly above them, creating segmented chambers!
            if (src.kind === 'wall') break;
            if (src.kind === 'tile' && (src.color || src.special !== 'none') && !src.ashLocked) {
              curr.color = src.color;
              curr.special = src.special;
              curr.id = src.id;
              curr.isNew = true;

              src.color = undefined;
              src.special = 'none';
              moved = true;
              break;
            }
          }
        }
      }
    }

    for (let r = 0; r < size; r++) {
      const cell = next[r][c];
      if (cell.kind === 'tile' && !cell.color && cell.special === 'none' && !cell.ashLocked) {
        cell.color = randomColor(colorCount);
        cell.special = 'none';
        cell.id = makeId();
        cell.isNew = true;
      }
    }
  }

  return next;
}

/**
 * Shared board-resolution pipeline used by both standard moves and power-ups:
 * - Resolves Special chains, Ember Keg blasts (Risk/Reward), Crates, Ash Blight, and Sun-Seals
 * - Ticks remaining Ember Keg fuses & spreads Ash Blight if neglected on standard turns
 */
function resolveImpactCoords(
  working: BoardCell[][],
  initialBlastCoords: [number, number][],
  adjacentDamageSeeds: [number, number][],
  colorCount: 4 | 5,
  tickHazards: boolean,
  forgedAt?: { r: number; c: number; special: SpecialType; color?: TileColor }
): MoveResult {
  const size = working.length;
  const clearedSet = new Set<string>();
  const damagedCrates = new Set<string>();
  const disarmedKegs = new Set<string>();
  const clearedAshSet = new Set<string>();
  const specialQueue: [number, number][] = [];
  const triggeredSpecials = new Set<string>();

  const clearedColors: Record<TileColor, number> = {
    cobalt: 0,
    amber: 0,
    jade: 0,
    cinnabar: 0,
    plum: 0,
  };
  let cratesBroken = 0;
  let cratesDamaged = 0;
  let sealsLit = 0;
  let kegsDisarmed = 0;
  let kegsExpiredPenalty = 0;
  let ashCleared = 0;
  let ashSpreadCount = 0;
  let chainsTriggered = 0;

  const hitObstacleAt = (or: number, oc: number) => {
    const key = `${or},${oc}`;
    const target = working[or]?.[oc];
    if (!target || target.kind === 'void' || target.kind === 'wall') return;

    // 1. Disarming/clearing Ash Blight unlocks the underlying tile!
    if (target.kind === 'tile' && target.ashLocked) {
      if (!clearedAshSet.has(key)) {
        clearedAshSet.add(key);
        target.ashLocked = false;
        ashCleared += 1;
      }
      return;
    }

    // 2. Cracking Clay Crates
    if (target.kind === 'crate') {
      if (damagedCrates.has(key)) return;
      damagedCrates.add(key);
      target.crateHp -= 1;
      cratesDamaged += 1;
      if (target.crateHp <= 0) {
        cratesBroken += 1;
        target.kind = 'tile';
        target.color = undefined;
        target.special = 'none';
        if (target.hasSeal && !target.sealLit) {
          target.sealLit = true;
          sealsLit += 1;
        }
      }
      return;
    }

    // 3. Risk/Reward: Detonating a Volatile Ember Keg triggers a FREE 3x3 Kiln Blast!
    if (target.kind === 'keg') {
      if (disarmedKegs.has(key)) return;
      disarmedKegs.add(key);
      kegsDisarmed += 1;
      target.kind = 'tile';
      target.crateHp = 0;
      target.kegFuse = undefined;
      target.color = undefined;
      target.special = 'none';

      for (let dr = -1; dr <= 1; dr++) {
        for (let dc = -1; dc <= 1; dc++) {
          const nr = or + dr;
          const nc = oc + dc;
          if (nr >= 0 && nr < size && nc >= 0 && nc < size && !(dr === 0 && dc === 0)) {
            const bCell = working[nr][nc];
            if (bCell.kind === 'void' || bCell.kind === 'wall') continue;
            if (bCell.kind === 'crate' || bCell.kind === 'keg' || bCell.ashLocked) {
              hitObstacleAt(nr, nc);
            } else if (bCell.kind === 'tile') {
              if (bCell.special !== 'none' && !triggeredSpecials.has(`${nr},${nc}`)) {
                triggeredSpecials.add(`${nr},${nc}`);
                specialQueue.push([nr, nc]);
              }
              clearedSet.add(`${nr},${nc}`);
            }
          }
        }
      }
    }
  };

  // Seed direct blast coordinates
  for (const [br, bc] of initialBlastCoords) {
    const bCell = working[br]?.[bc];
    if (!bCell || bCell.kind === 'void' || bCell.kind === 'wall') continue;
    const bKey = `${br},${bc}`;
    if (bCell.kind === 'crate' || bCell.kind === 'keg' || bCell.ashLocked) {
      hitObstacleAt(br, bc);
      continue;
    }
    if (bCell.special !== 'none' && !triggeredSpecials.has(bKey)) {
      triggeredSpecials.add(bKey);
      specialQueue.push([br, bc]);
    }
    clearedSet.add(bKey);
  }

  // Seed adjacent obstacle damage (for normal clusters & prism hits)
  for (const [sr, sc] of adjacentDamageSeeds) {
    for (const [dr, dc] of DIRS) {
      hitObstacleAt(sr + dr, sc + dc);
    }
  }

  // Drain any triggered Special Tiles (Line Kilns, Bombs, Prisms)
  while (specialQueue.length > 0) {
    const [sr, sc] = specialQueue.shift()!;
    const spCell = working[sr][sc];
    const spType = spCell.special;
    chainsTriggered += 1;

    const blastCoords: [number, number][] = [[sr, sc]];

    if (spType === 'line_h') {
      for (let col = 0; col < size; col++) {
        if (working[sr][col].kind === 'wall') {
          if (col < sc) continue;
        }
        blastCoords.push([sr, col]);
      }
    } else if (spType === 'line_v') {
      for (let row = 0; row < size; row++) blastCoords.push([row, sc]);
    } else if (spType === 'bomb') {
      for (let dr = -1; dr <= 1; dr++) {
        for (let dc = -1; dc <= 1; dc++) {
          const nr = sr + dr;
          const nc = sc + dc;
          if (nr >= 0 && nr < size && nc >= 0 && nc < size) blastCoords.push([nr, nc]);
        }
      }
    } else if (spType === 'prism') {
      const counts: Record<TileColor, number> = {
        cobalt: 0,
        amber: 0,
        jade: 0,
        cinnabar: 0,
        plum: 0,
      };
      for (let rr = 0; rr < size; rr++) {
        for (let cc = 0; cc < size; cc++) {
          const cCell = working[rr][cc];
          if (cCell.kind === 'tile' && cCell.color && !cCell.ashLocked) {
            counts[cCell.color] += 1;
          }
        }
      }
      let bestColor: TileColor = TILE_COLORS[0];
      let bestCount = -1;
      for (const colKey of TILE_COLORS) {
        if (counts[colKey] > bestCount) {
          bestCount = counts[colKey];
          bestColor = colKey;
        }
      }
      for (let rr = 0; rr < size; rr++) {
        for (let cc = 0; cc < size; cc++) {
          const cCell = working[rr][cc];
          if (cCell.kind === 'tile' && cCell.color === bestColor && !cCell.ashLocked) {
            blastCoords.push([rr, cc]);
          }
        }
      }
    }

    for (const [br, bc] of blastCoords) {
      const bCell = working[br]?.[bc];
      if (!bCell || bCell.kind === 'void' || bCell.kind === 'wall') continue;
      const bKey = `${br},${bc}`;
      if (bCell.kind === 'crate' || bCell.kind === 'keg' || bCell.ashLocked) {
        hitObstacleAt(br, bc);
        continue;
      }
      if (bCell.special !== 'none' && !triggeredSpecials.has(bKey)) {
        triggeredSpecials.add(bKey);
        specialQueue.push([br, bc]);
      }
      clearedSet.add(bKey);
    }

    if (spType === 'prism') {
      Array.from(clearedSet).forEach((key) => {
        const [cr, cc] = key.split(',').map(Number);
        for (const [dr, dc] of DIRS) {
          hitObstacleAt(cr + dr, cc + dc);
        }
      });
    }
  }

  // Apply tile clears & count colors/seals
  const clearedCoords: [number, number][] = [];
  clearedSet.forEach((key) => {
    const [cr, cc] = key.split(',').map(Number);
    clearedCoords.push([cr, cc]);
    const cell = working[cr][cc];
    if (cell.kind === 'tile') {
      if (cell.color) clearedColors[cell.color] += 1;
      if (cell.hasSeal && !cell.sealLit) {
        cell.sealLit = true;
        sealsLit += 1;
      }
      cell.color = undefined;
      cell.special = 'none';
    }
  });

  // Place forged special if a cluster of 5+ created one
  const forgedSpecial: SpecialType = forgedAt ? forgedAt.special : 'none';
  if (forgedAt && forgedAt.special !== 'none') {
    const target = working[forgedAt.r][forgedAt.c];
    target.kind = 'tile';
    target.special = forgedAt.special;
    target.color = forgedAt.special === 'prism' ? undefined : forgedAt.color;
    target.justForged = true;
  }

  // Risk/Reward turn hazards (only tick on real turn moves, not free boosters!)
  if (tickHazards) {
    // Tick Ember Keg fuses: if a keg fuse hits 0, it overheats & drains 1 extra move, then resets fuse to 3
    for (let rr = 0; rr < size; rr++) {
      for (let cc = 0; cc < size; cc++) {
        const cell = working[rr][cc];
        if (cell.kind === 'keg') {
          const nextFuse = (cell.kegFuse ?? 3) - 1;
          if (nextFuse <= 0) {
            kegsExpiredPenalty += 1;
            cell.kegFuse = 3;
          } else {
            cell.kegFuse = nextFuse;
          }
        }
      }
    }

    // Spread Cursed Ash by 1 tile ONLY if ash exists on board and player cleared 0 ash this turn
    if (ashCleared === 0) {
      const ashCandidates: [number, number][] = [];
      for (let rr = 0; rr < size; rr++) {
        for (let cc = 0; cc < size; cc++) {
          if (working[rr][cc].kind === 'tile' && working[rr][cc].ashLocked) {
            for (const [dr, dc] of DIRS) {
              const nr = rr + dr;
              const nc = cc + dc;
              const neighbor = working[nr]?.[nc];
              if (
                neighbor &&
                neighbor.kind === 'tile' &&
                !neighbor.ashLocked &&
                neighbor.special === 'none' &&
                neighbor.color &&
                !clearedSet.has(`${nr},${nc}`)
              ) {
                ashCandidates.push([nr, nc]);
              }
            }
          }
        }
      }
      if (ashCandidates.length > 0) {
        const [sr, sc] = ashCandidates[Math.floor(Math.random() * ashCandidates.length)];
        working[sr][sc].ashLocked = true;
        ashSpreadCount = 1;
      }
    }
  }

  // Score calculation
  const tileCount = clearedCoords.length;
  const clusterBonus = tileCount >= 5 ? tileCount * tileCount * 12 : tileCount * 45;
  const chainMultiplier = chainsTriggered > 1 ? 1 + (chainsTriggered - 1) * 0.45 : 1;
  const points = Math.round(
    (clusterBonus +
      cratesDamaged * 90 +
      cratesBroken * 140 +
      sealsLit * 160 +
      kegsDisarmed * 250 +
      ashCleared * 120 +
      (forgedSpecial !== 'none' ? 180 : 0)) *
      chainMultiplier
  );

  let nextBoard = applyGravityAndRefill(working, colorCount);

  if (forgedAt && forgedAt.special !== 'none') {
    const forgedId = working[forgedAt.r][forgedAt.c].id;
    for (let rr = 0; rr < size; rr++) {
      for (let cc = 0; cc < size; cc++) {
        if (nextBoard[rr][cc].id === forgedId && nextBoard[rr][cc].special === forgedAt.special) {
          nextBoard[rr][cc].justForged = true;
        }
      }
    }
  }

  let autoShuffled = false;
  if (!hasAnyValidMove(nextBoard)) {
    nextBoard = shuffleBoard(nextBoard, colorCount);
    autoShuffled = true;
  }

  return {
    valid: true,
    board: nextBoard,
    clearedCoords,
    clearedColors,
    cratesBroken,
    cratesDamaged,
    sealsLit,
    kegsDisarmed,
    kegsExpiredPenalty,
    ashCleared,
    ashSpreadCount,
    points,
    forgedSpecial,
    chainsTriggered,
    autoShuffled,
  };
}

export function executeMove(
  board: BoardCell[][],
  r: number,
  c: number,
  colorCount: 4 | 5
): MoveResult {
  const origin = board[r]?.[c];
  if (!origin || origin.kind !== 'tile' || origin.ashLocked) return emptyMoveResult(board);

  const working = cloneBoard(board);

  if (origin.special !== 'none') {
    return resolveImpactCoords(working, [[r, c]], [], colorCount, true);
  }

  const cluster = findCluster(working, r, c);
  if (cluster.length < 2) return emptyMoveResult(board);

  const forgedSpecial = getSpecialForClusterSize(cluster.length);
  return resolveImpactCoords(
    working,
    cluster,
    cluster,
    colorCount,
    true,
    forgedSpecial !== 'none'
      ? { r, c, special: forgedSpecial, color: origin.color }
      : undefined
  );
}

export function applyHammerBooster(
  board: BoardCell[][],
  r: number,
  c: number,
  colorCount: 4 | 5
): MoveResult {
  const cell = board[r]?.[c];
  if (!cell || cell.kind === 'void' || cell.kind === 'wall') return emptyMoveResult(board);

  const working = cloneBoard(board);
  return resolveImpactCoords(working, [[r, c]], [], colorCount, false);
}

/**
 * New Power-Up 1: Cross Beam — Fires both a horizontal and vertical Kiln laser across (r, c),
 * cracking crates, detonating Ember Kegs, stripping Ash Blight, and chaining Specials without costing a move.
 */
export function applyCrossBeamBooster(
  board: BoardCell[][],
  r: number,
  c: number,
  colorCount: 4 | 5
): MoveResult {
  const cell = board[r]?.[c];
  if (!cell || cell.kind === 'void' || cell.kind === 'wall') return emptyMoveResult(board);

  const size = board.length;
  const working = cloneBoard(board);
  const coords: [number, number][] = [];
  for (let i = 0; i < size; i++) {
    coords.push([r, i]);
    if (i !== r) coords.push([i, c]);
  }
  return resolveImpactCoords(working, coords, [], colorCount, false);
}

/**
 * New Power-Up 2: Color Nova — Vaporizes every tile matching the tapped color across the entire arena
 * and damages obstacles adjacent to every cleared tile without costing a move.
 */
export function applyColorNovaBooster(
  board: BoardCell[][],
  r: number,
  c: number,
  colorCount: 4 | 5
): MoveResult {
  const origin = board[r]?.[c];
  if (!origin || origin.kind !== 'tile' || !origin.color) return emptyMoveResult(board);

  const targetColor = origin.color;
  const size = board.length;
  const working = cloneBoard(board);
  const coords: [number, number][] = [];

  for (let rr = 0; rr < size; rr++) {
    for (let cc = 0; cc < size; cc++) {
      const cell = working[rr][cc];
      if (cell.kind === 'tile' && cell.color === targetColor) {
        coords.push([rr, cc]);
      }
    }
  }

  if (coords.length === 0) return emptyMoveResult(board);
  return resolveImpactCoords(working, coords, coords, colorCount, false);
}

export function findBestHint(board: BoardCell[][]): [number, number][] {
  const size = board.length;
  const visited = new Set<string>();
  let bestScore = -1;
  let bestCells: [number, number][] = [];

  for (let r = 0; r < size; r++) {
    for (let c = 0; c < size; c++) {
      const cell = board[r][c];
      if (cell.kind !== 'tile' || cell.ashLocked) continue;
      if (cell.special !== 'none') {
        const spScore = cell.special === 'prism' ? 200 : cell.special === 'bomb' ? 140 : 110;
        if (spScore > bestScore) {
          bestScore = spScore;
          bestCells = [[r, c]];
        }
        continue;
      }
      const key = `${r},${c}`;
      if (visited.has(key)) continue;
      const cluster = findCluster(board, r, c);
      cluster.forEach(([cr, cc]) => visited.add(`${cr},${cc}`));
      if (cluster.length < 2) continue;

      let score = cluster.length * 10;
      if (cluster.length >= 5) score += 35;
      if (cluster.length >= 7) score += 40;
      for (const [cr, cc] of cluster) {
        if (board[cr][cc].hasSeal && !board[cr][cc].sealLit) score += 28;
        for (const [dr, dc] of DIRS) {
          const nb = board[cr + dr]?.[cc + dc];
          if (nb?.kind === 'crate') score += 22;
          if (nb?.kind === 'keg') score += (nb.kegFuse ?? 3) <= 1 ? 80 : 40;
          if (nb?.ashLocked) score += 34;
        }
      }
      if (score > bestScore) {
        bestScore = score;
        bestCells = cluster;
      }
    }
  }

  return bestCells;
}
