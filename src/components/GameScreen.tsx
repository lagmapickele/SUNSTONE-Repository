import React, { useCallback, useEffect, useMemo, useState } from 'react';
import {
  ArrowLeft,
  Coins,
  Crosshair,
  Flame,
  Gem,
  Hammer,
  Heart,
  Lightbulb,
  Music,
  RotateCcw,
  ShoppingBag,
  Shuffle,
  Sparkles,
  Tv,
  Volume2,
  VolumeX,
  Zap,
} from 'lucide-react';
import { LIVEOPS_MILESTONES, TILE_META } from '../data/defaultConfig';
import {
  BOARD_THEMES,
  getHolidayEventById,
  GREATER_AD_POWERUPS,
  TILE_SKINS,
} from '../data/holidayEvents';
import {
  applyColorNovaBooster,
  applyCrossBeamBooster,
  applyHammerBooster,
  createBoardFromLevel,
  executeMove,
  findBestHint,
  findCluster,
  getPreviewSpecialForSize,
  injectStreakSpecials,
  shuffleBoard,
} from '../engine/puzzleLogic';
import {
  ActiveGameSnapshot,
  AdConfig,
  AppWorkspace,
  BoardCell,
  BoardThemeId,
  EconomyConfig,
  GameResultPayload,
  GreaterAdRewardOption,
  HolidayEventId,
  LevelConfig,
  PlayerProfile,
  ShopOffer,
  SpecialType,
  TelemetryEntry,
  TileSkinId,
  TrophyId,
} from '../types/game';
import { soundEngine } from '../utils/soundEngine';
import { LiveOpsModal, ShopModal } from './ShopAndLiveOpsModals';
import {
  AshVeilOverlay,
  BasaltWallGlyph,
  CrateGlyph,
  EmberKegGlyph,
  GlazeGlyph,
  SpecialGlyph,
} from './TileGlyph';
import { ActiveAdRequest, WebBannerAdSlot, WebRectangleAdSpace } from './WebAdSystem';

const BOARD_TEXTURE_SRC = '/src/assets/images/sunstone_board_surface_1797066101254.jpg';

type ActivePowerUp = 'none' | 'hammer' | 'crossBeam' | 'colorNova';

interface FloatingText {
  id: number;
  text: string;
  subtext?: string;
}

interface SparkParticle {
  id: number;
  tx: number;
  ty: number;
  rot: number;
  size: number;
  colorHex: string;
}

interface BoardBurstFx {
  id: number;
  xPct: number;
  yPct: number;
  colorHex: string;
  hasShockwave?: boolean;
  laserH?: boolean;
  laserV?: boolean;
  novaSweep?: boolean;
  sparks: SparkParticle[];
}

interface GameScreenProps {
  activeLevel: LevelConfig;
  resumeSnapshot: ActiveGameSnapshot | null;
  economy: EconomyConfig;
  adConfig: AdConfig;
  profile: PlayerProfile;
  onConsumeResumeSnapshot: () => void;
  onPreserveSnapshot: (snapshot: ActiveGameSnapshot) => void;
  onFinishLevel: (result: GameResultPayload) => void;
  onNavigate: (workspace: AppWorkspace) => void;
  onToggleSound: () => void;
  onOpenAudioTheme: () => void;
  onUpdateProfile: (updater: (prev: PlayerProfile) => PlayerProfile) => void;
  onBuyOffer: (offer: ShopOffer) => { ok: boolean; message: string };
  onEquipTheme: (themeId: BoardThemeId) => void;
  onEquipTileSkin: (skinId: TileSkinId) => void;
  onEquipTrophy: (trophyId: TrophyId | null) => void;
  onClaimMilestone: (milestoneId: string) => void;
  onClaimHolidayMilestone: (eventId: HolidayEventId, milestoneId: string) => void;
  onSelectHolidayEvent: (eventId: HolidayEventId) => void;
  onWatchGreaterPowerUpAd: (option: GreaterAdRewardOption) => void;
  onRecordTelemetry: (entry: TelemetryEntry) => void;
  onTriggerAd: (req: ActiveAdRequest) => void;
  onBannerClick: (levelId: number) => void;
}

export const GameScreen: React.FC<GameScreenProps> = ({
  activeLevel,
  resumeSnapshot,
  economy,
  adConfig,
  profile,
  onConsumeResumeSnapshot,
  onPreserveSnapshot,
  onFinishLevel,
  onNavigate,
  onToggleSound,
  onOpenAudioTheme,
  onUpdateProfile,
  onBuyOffer,
  onEquipTheme,
  onEquipTileSkin,
  onEquipTrophy,
  onClaimMilestone,
  onClaimHolidayMilestone,
  onSelectHolidayEvent,
  onWatchGreaterPowerUpAd,
  onRecordTelemetry,
  onTriggerAd,
  onBannerClick,
}) => {
  const [board, setBoard] = useState<BoardCell[][]>(() => {
    if (resumeSnapshot && resumeSnapshot.levelId === activeLevel.id) {
      return resumeSnapshot.board;
    }
    return injectStreakSpecials(createBoardFromLevel(activeLevel), profile.winStreak);
  });
  const [movesLeft, setMovesLeft] = useState<number>(() => {
    if (resumeSnapshot && resumeSnapshot.levelId === activeLevel.id) {
      return resumeSnapshot.movesLeft;
    }
    const prevLosses = profile.consecutiveLossesOnLevel[activeLevel.id] ?? 0;
    return activeLevel.moves + (prevLosses >= 2 ? 2 : 0);
  });
  const [score, setScore] = useState<number>(() =>
    resumeSnapshot && resumeSnapshot.levelId === activeLevel.id ? resumeSnapshot.score : 0
  );
  const [objectiveProgress, setObjectiveProgress] = useState<number[]>(() =>
    resumeSnapshot && resumeSnapshot.levelId === activeLevel.id
      ? resumeSnapshot.objectiveProgress
      : activeLevel.objectives.map(() => 0)
  );
  const [attemptStats, setAttemptStats] = useState(() =>
    resumeSnapshot && resumeSnapshot.levelId === activeLevel.id
      ? resumeSnapshot.attemptStats
      : {
          movesUsed: 0,
          specialsForged: 0,
          chainsTriggered: 0,
          boostersUsed: 0,
          coinsSpent: 0,
          gemsSpent: 0,
          adContinued: false,
        }
  );

  const [hoveredCoord, setHoveredCoord] = useState<[number, number] | null>(null);
  const [hintCoords, setHintCoords] = useState<Set<string>>(new Set());
  const [blastCoords, setBlastCoords] = useState<Set<string>>(new Set());
  const [activePowerUp, setActivePowerUp] = useState<ActivePowerUp>('none');
  const [isShaking, setIsShaking] = useState<boolean>(false);
  const [floatingTexts, setFloatingTexts] = useState<FloatingText[]>([]);
  const [burstFx, setBurstFx] = useState<BoardBurstFx[]>([]);
  const [statusNotice, setStatusNotice] = useState<string | null>(() => {
    if (resumeSnapshot && resumeSnapshot.levelId === activeLevel.id) {
      return 'Board restored — keep going!';
    }
    const prevLosses = profile.consecutiveLossesOnLevel[activeLevel.id] ?? 0;
    if (profile.winStreak >= 3) return `Win Streak ${profile.winStreak}: Started with Line Kiln + Bomb!`;
    if (profile.winStreak === 2) return 'Win Streak 2: Started with a free Line Kiln!';
    if (prevLosses >= 2) return 'Bonus Assist: +2 extra moves added to help you clear this level!';
    return activeLevel.ftueTip ?? null;
  });
  const [showShop, setShowShop] = useState<boolean>(false);
  const [showLiveOps, setShowLiveOps] = useState<boolean>(false);
  const [showAdVault, setShowAdVault] = useState<boolean>(false);
  const [boardImgFailed, setBoardImgFailed] = useState<boolean>(false);

  const equippedThemeMeta = BOARD_THEMES[profile.equippedTheme] ?? BOARD_THEMES.basalt_hearth;
  const equippedSkinMeta = TILE_SKINS[profile.equippedTileSkin] ?? TILE_SKINS.classic_glaze;
  const activeHoliday = getHolidayEventById(profile.activeHolidayEventId);

  useEffect(() => {
    if (resumeSnapshot && resumeSnapshot.levelId === activeLevel.id) {
      onConsumeResumeSnapshot();
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const resetLevel = useCallback(
    (level: LevelConfig) => {
      const prevLosses = profile.consecutiveLossesOnLevel[level.id] ?? 0;
      const pityMoves = prevLosses >= 2 ? 2 : 0;
      setBoard(injectStreakSpecials(createBoardFromLevel(level), profile.winStreak));
      setMovesLeft(level.moves + pityMoves);
      setScore(0);
      setObjectiveProgress(level.objectives.map(() => 0));
      setHoveredCoord(null);
      setHintCoords(new Set());
      setBlastCoords(new Set());
      setActivePowerUp('none');
      setStatusNotice(level.ftueTip ?? null);
      setAttemptStats({
        movesUsed: 0,
        specialsForged: 0,
        chainsTriggered: 0,
        boostersUsed: 0,
        coinsSpent: 0,
        gemsSpent: 0,
        adContinued: false,
      });
    },
    [profile.consecutiveLossesOnLevel, profile.winStreak]
  );

  const spawnFloat = useCallback((text: string, subtext?: string) => {
    const id = Date.now() + Math.random();
    setFloatingTexts((prev) => [...prev.slice(-3), { id, text, subtext }]);
    setTimeout(() => {
      setFloatingTexts((prev) => prev.filter((item) => item.id !== id));
    }, 900);
  }, []);

  const spawnBoardFx = useCallback(
    (
      r: number,
      c: number,
      opts: {
        colorHex?: string;
        sparkCount?: number;
        spreadPx?: number;
        hasShockwave?: boolean;
        laserH?: boolean;
        laserV?: boolean;
        novaSweep?: boolean;
      }
    ) => {
      const id = Date.now() + Math.random();
      const gridSize = activeLevel.gridSize;
      const xPct = ((c + 0.5) / gridSize) * 100;
      const yPct = ((r + 0.5) / gridSize) * 100;
      const colorHex = opts.colorHex ?? '#FBBF24';
      const count = opts.sparkCount ?? 8;
      const spread = opts.spreadPx ?? 72;

      const sparks: SparkParticle[] = Array.from({ length: count }, (_, idx) => {
        const angle = (Math.PI * 2 * idx) / count + (Math.random() - 0.5) * 0.45;
        const dist = spread * (0.55 + Math.random() * 0.65);
        return {
          id: idx,
          tx: Math.round(Math.cos(angle) * dist),
          ty: Math.round(Math.sin(angle) * dist),
          rot: Math.round((Math.random() - 0.5) * 260),
          size: idx % 3 === 0 ? 7 : 5,
          colorHex: idx % 4 === 0 ? '#FEF3C7' : colorHex,
        };
      });

      setBurstFx((prev) => [
        ...prev.slice(-4),
        {
          id,
          xPct,
          yPct,
          colorHex,
          hasShockwave: opts.hasShockwave,
          laserH: opts.laserH,
          laserV: opts.laserV,
          novaSweep: opts.novaSweep,
          sparks,
        },
      ]);

      setTimeout(() => {
        setBurstFx((prev) => prev.filter((item) => item.id !== id));
      }, 520);
    },
    [activeLevel.gridSize]
  );

  const hoveredClusterInfo = useMemo(() => {
    if (!hoveredCoord || activePowerUp !== 'none') {
      return { coords: new Set<string>(), previewSpecial: 'none' as SpecialType, size: 0 };
    }
    const [hr, hc] = hoveredCoord;
    const cell = board[hr]?.[hc];
    if (!cell || cell.kind !== 'tile' || cell.ashLocked) {
      return { coords: new Set<string>(), previewSpecial: 'none' as SpecialType, size: 0 };
    }
    if (cell.special !== 'none') {
      return { coords: new Set<string>([`${hr},${hc}`]), previewSpecial: cell.special, size: 1 };
    }
    const cluster = findCluster(board, hr, hc);
    if (cluster.length < 2) {
      return { coords: new Set<string>(), previewSpecial: 'none' as SpecialType, size: 0 };
    }
    return {
      coords: new Set(cluster.map(([r, c]) => `${r},${c}`)),
      previewSpecial: getPreviewSpecialForSize(cluster.length),
      size: cluster.length,
    };
  }, [hoveredCoord, board, activePowerUp]);

  const computeStars = useCallback(
    (finalScore: number): number => {
      const [s1, s2, s3] = activeLevel.starThresholds;
      if (finalScore >= s3) return 3;
      if (finalScore >= s2) return 2;
      if (finalScore >= s1) return 1;
      return 1;
    },
    [activeLevel.starThresholds]
  );

  const evaluateEndState = useCallback(
    (
      nextBoard: BoardCell[][],
      nextProgress: number[],
      nextMoves: number,
      nextScore: number,
      nextStats: typeof attemptStats
    ) => {
      const allDone = activeLevel.objectives.every((obj, idx) => nextProgress[idx] >= obj.target);

      if (allDone) {
        const moveBonus = nextMoves * 180;
        const finalScore = nextScore + moveBonus;
        const stars = computeStars(finalScore);
        const streakBonus = profile.winStreak >= 1 ? Math.round(activeLevel.coinReward * 0.15) : 0;
        const coinsEarned = activeLevel.coinReward + stars * economy.starBonusCoins + streakBonus;
        const flamesEarned = 18 + stars * 6;

        soundEngine.playWin();

        onUpdateProfile((prev) => {
          const existing = prev.completedLevels[activeLevel.id];
          const nextStreak = prev.winStreak + 1;
          const nextLosses = { ...prev.consecutiveLossesOnLevel };
          delete nextLosses[activeLevel.id];

          const evId = prev.activeHolidayEventId;
          const holidayBonus =
            evId === 'midsummer_solar' && nextStreak >= 2
              ? Math.round(flamesEarned * 1.5)
              : evId === 'spring_blossom' && stars === 3
              ? flamesEarned + 15
              : flamesEarned;

          return {
            ...prev,
            coins: prev.coins + coinsEarned,
            liveOpsFlames: prev.liveOpsFlames + flamesEarned,
            holidayTokens: {
              ...prev.holidayTokens,
              [evId]: (prev.holidayTokens?.[evId] ?? 0) + holidayBonus,
            },
            winStreak: nextStreak,
            bestWinStreak: Math.max(prev.bestWinStreak, nextStreak),
            levelsPlayedSinceAd: prev.levelsPlayedSinceAd + 1,
            consecutiveLossesOnLevel: nextLosses,
            questProgress: {
              ...prev.questProgress,
              levels_won: prev.questProgress.levels_won + 1,
            },
            completedLevels: {
              ...prev.completedLevels,
              [activeLevel.id]: {
                stars: Math.max(existing?.stars ?? 0, stars),
                bestScore: Math.max(existing?.bestScore ?? 0, finalScore),
              },
            },
          };
        });

        onRecordTelemetry({
          id: `tel_${Date.now()}`,
          timestamp: Date.now(),
          levelId: activeLevel.id,
          levelName: activeLevel.name,
          outcome: 'win',
          movesUsed: nextStats.movesUsed,
          movesLeft: nextMoves,
          score: finalScore,
          stars,
          specialsForged: nextStats.specialsForged,
          chainsTriggered: nextStats.chainsTriggered,
          boostersUsed: nextStats.boostersUsed,
          coinsEarned,
          coinsSpent: nextStats.coinsSpent,
          gemsSpent: nextStats.gemsSpent,
          adTriggered: nextStats.adContinued,
        });

        onFinishLevel({
          outcome: 'win',
          level: activeLevel,
          score: finalScore,
          moveBonus,
          movesLeft: nextMoves,
          stars,
          coinsEarned,
          flamesEarned,
          doubledClaimed: false,
          objectiveProgress: nextProgress,
          adAlreadyUsed: nextStats.adContinued,
        });
      } else if (nextMoves <= 0) {
        soundEngine.playLose();
        onUpdateProfile((prev) => ({
          ...prev,
          hearts: Math.max(0, prev.hearts - 1),
        }));

        onFinishLevel({
          outcome: 'out_of_moves',
          level: activeLevel,
          score: nextScore,
          moveBonus: 0,
          movesLeft: 0,
          stars: 0,
          coinsEarned: 0,
          flamesEarned: 0,
          doubledClaimed: false,
          objectiveProgress: nextProgress,
          adAlreadyUsed: nextStats.adContinued,
          snapshot: {
            levelId: activeLevel.id,
            board: nextBoard,
            movesLeft: 0,
            score: nextScore,
            objectiveProgress: nextProgress,
            attemptStats: nextStats,
          },
        });
      }
    },
    [
      activeLevel,
      computeStars,
      economy.starBonusCoins,
      onFinishLevel,
      onRecordTelemetry,
      onUpdateProfile,
      profile.winStreak,
    ]
  );

  const computeNextProgress = useCallback(
    (res: ReturnType<typeof executeMove>) =>
      activeLevel.objectives.map((obj, idx) => {
        const prevVal = objectiveProgress[idx] ?? 0;
        if (obj.kind === 'color' && obj.color) return prevVal + (res.clearedColors[obj.color] ?? 0);
        if (obj.kind === 'crate') return prevVal + res.cratesBroken;
        if (obj.kind === 'seal') return prevVal + res.sealsLit;
        if (obj.kind === 'keg') return prevVal + res.kegsDisarmed;
        if (obj.kind === 'ash') return prevVal + res.ashCleared;
        return prevVal;
      }),
    [activeLevel.objectives, objectiveProgress]
  );

  const handleCellClick = (r: number, c: number) => {
    setHintCoords(new Set());
    setStatusNotice(null);

    // Active Power-Up Targeting (Hammer, Cross Beam, or Color Nova)
    if (activePowerUp !== 'none') {
      const res =
        activePowerUp === 'hammer'
          ? applyHammerBooster(board, r, c, activeLevel.colorCount)
          : activePowerUp === 'crossBeam'
          ? applyCrossBeamBooster(board, r, c, activeLevel.colorCount)
          : applyColorNovaBooster(board, r, c, activeLevel.colorCount);

      if (!res.valid) {
        soundEngine.playInvalid();
        if (activePowerUp === 'colorNova') {
          setStatusNotice('Color Nova must target a colored ceramic tile.');
        }
        return;
      }

      const targetCell = board[r]?.[c];
      const fxHex = targetCell?.color ? TILE_META[targetCell.color].accentHex : '#FBBF24';

      soundEngine.playBlast(activePowerUp === 'hammer' ? 1 : 2);
      if (activePowerUp !== 'hammer') {
        setIsShaking(true);
        setTimeout(() => setIsShaking(false), 260);
      }

      if (res.clearedCoords.length > 0) {
        setBlastCoords(new Set(res.clearedCoords.map(([br, bc]) => `${br},${bc}`)));
        setTimeout(() => setBlastCoords(new Set()), 280);
      }

      if (activePowerUp === 'hammer') {
        spawnBoardFx(r, c, {
          colorHex: fxHex,
          sparkCount: 10,
          spreadPx: 68,
          hasShockwave: true,
        });
      } else if (activePowerUp === 'crossBeam') {
        spawnBoardFx(r, c, {
          colorHex: '#FBBF24',
          sparkCount: 16,
          spreadPx: 96,
          hasShockwave: true,
          laserH: true,
          laserV: true,
        });
      } else {
        spawnBoardFx(r, c, {
          colorHex: fxHex,
          sparkCount: 18,
          spreadPx: 112,
          hasShockwave: true,
          novaSweep: true,
        });
      }

      const usedPowerUp = activePowerUp;
      setActivePowerUp('none');
      setBoard(res.board);
      const nextScore = score + res.points;
      setScore(nextScore);

      const nextProgress = computeNextProgress(res);
      setObjectiveProgress(nextProgress);

      const nextStats = { ...attemptStats, boostersUsed: attemptStats.boostersUsed + 1 };
      setAttemptStats(nextStats);

      const extraFlames = res.kegsDisarmed * 3 + res.ashCleared * 2;
      onUpdateProfile((prev) => ({
        ...prev,
        boosters: {
          ...prev.boosters,
          hammer:
            usedPowerUp === 'hammer' ? Math.max(0, prev.boosters.hammer - 1) : prev.boosters.hammer,
          crossBeam:
            usedPowerUp === 'crossBeam'
              ? Math.max(0, prev.boosters.crossBeam - 1)
              : prev.boosters.crossBeam,
          colorNova:
            usedPowerUp === 'colorNova'
              ? Math.max(0, prev.boosters.colorNova - 1)
              : prev.boosters.colorNova,
        },
        liveOpsFlames: prev.liveOpsFlames + economy.liveOpsFlamePerPop + extraFlames,
        questProgress: {
          ...prev.questProgress,
          tiles_popped: prev.questProgress.tiles_popped + res.clearedCoords.length,
        },
      }));

      const powerLabel =
        usedPowerUp === 'hammer'
          ? 'Kiln Hammer'
          : usedPowerUp === 'crossBeam'
          ? 'Cross Beam Blast!'
          : 'Color Nova Sweep!';
      spawnFloat(`+${res.points}`, powerLabel);
      evaluateEndState(res.board, nextProgress, movesLeft, nextScore, nextStats);
      return;
    }

    // Standard Move
    const clickedCell = board[r]?.[c];
    const clickedHex = clickedCell?.color ? TILE_META[clickedCell.color].accentHex : '#FBBF24';
    const res = executeMove(board, r, c, activeLevel.colorCount);
    if (!res.valid) {
      soundEngine.playInvalid();
      return;
    }

    if (res.chainsTriggered > 0 || res.kegsDisarmed > 0) {
      soundEngine.playBlast(Math.max(1, res.chainsTriggered + res.kegsDisarmed));
      setIsShaking(true);
      setTimeout(() => setIsShaking(false), 260);
    } else if (res.forgedSpecial !== 'none') {
      soundEngine.playForge();
    } else {
      soundEngine.playPop(res.clearedCoords.length);
    }
    if (res.cratesDamaged > 0) {
      setTimeout(() => soundEngine.playCrateCrack(), 45);
    }

    if (res.clearedCoords.length >= 5 || res.chainsTriggered > 0 || res.kegsDisarmed > 0) {
      setBlastCoords(new Set(res.clearedCoords.map(([br, bc]) => `${br},${bc}`)));
      setTimeout(() => setBlastCoords(new Set()), 280);
    }

    const isBigEvent =
      res.chainsTriggered > 0 ||
      res.kegsDisarmed > 0 ||
      res.forgedSpecial !== 'none' ||
      clickedCell?.special !== 'none';
    spawnBoardFx(r, c, {
      colorHex: clickedHex,
      sparkCount: Math.min(16, Math.max(6, res.clearedCoords.length + (isBigEvent ? 4 : 0))),
      spreadPx: isBigEvent ? 94 : 62,
      hasShockwave: isBigEvent || res.clearedCoords.length >= 5,
      laserH: clickedCell?.special === 'line_h' || res.forgedSpecial === 'line_h',
      laserV: clickedCell?.special === 'line_v' || res.forgedSpecial === 'line_v',
      novaSweep: clickedCell?.special === 'prism' || res.forgedSpecial === 'prism',
    });

    const nextMoves = Math.max(0, movesLeft - 1 - res.kegsExpiredPenalty);
    const nextScore = score + res.points;
    const nextProgress = computeNextProgress(res);

    setBoard(res.board);
    setMovesLeft(nextMoves);
    setScore(nextScore);
    setObjectiveProgress(nextProgress);

    const nextStats = {
      ...attemptStats,
      movesUsed: attemptStats.movesUsed + 1,
      specialsForged: attemptStats.specialsForged + (res.forgedSpecial !== 'none' ? 1 : 0),
      chainsTriggered: attemptStats.chainsTriggered + res.chainsTriggered,
    };
    setAttemptStats(nextStats);

    const flamesGain =
      Math.max(1, Math.floor((res.clearedCoords.length * economy.liveOpsFlamePerPop) / 2)) +
      res.kegsDisarmed * 3 +
      res.ashCleared * 2;
    onUpdateProfile((prev) => {
      const evId = prev.activeHolidayEventId;
      const holidayTokenGain =
        flamesGain +
        (evId === 'winter_frostfire' ? (res.kegsDisarmed + res.ashCleared) * 2 : 0) +
        (evId === 'lunar_lantern' && res.forgedSpecial !== 'none' ? 4 : 0);

      return {
        ...prev,
        liveOpsFlames: prev.liveOpsFlames + flamesGain,
        holidayTokens: {
          ...prev.holidayTokens,
          [evId]: (prev.holidayTokens?.[evId] ?? 0) + holidayTokenGain,
        },
        questProgress: {
          ...prev.questProgress,
          tiles_popped: prev.questProgress.tiles_popped + res.clearedCoords.length,
          specials_forged:
            prev.questProgress.specials_forged + (res.forgedSpecial !== 'none' ? 1 : 0),
        },
      };
    });

    const specialLabel =
      res.kegsExpiredPenalty > 0
        ? `Keg Overheated! -${res.kegsExpiredPenalty} Move`
        : res.kegsDisarmed > 0
        ? `Ember Keg 3×3 Blast! (+${res.kegsDisarmed * 250})`
        : res.ashCleared > 0
        ? `Ash Cleared! (+${res.ashCleared * 120})`
        : res.forgedSpecial === 'prism'
        ? 'Sunstone Forged!'
        : res.forgedSpecial === 'bomb'
        ? 'Kiln Bomb!'
        : res.forgedSpecial === 'line_h' || res.forgedSpecial === 'line_v'
        ? 'Line Kiln!'
        : res.chainsTriggered >= 2
        ? `Chain ×${res.chainsTriggered}!`
        : undefined;

    spawnFloat(`+${res.points}`, specialLabel);

    if (res.kegsExpiredPenalty > 0) {
      setStatusNotice('An Ember Keg fuse expired and drained 1 extra Move! Detonate kegs early for free 3×3 blasts.');
    } else if (res.ashSpreadCount > 0) {
      setStatusNotice('Ash Blight spread to an adjacent tile! Pop next to Ash to stop it.');
    } else if (res.autoShuffled) {
      setStatusNotice('No moves left — board automatically reshuffled for free!');
    }

    evaluateEndState(res.board, nextProgress, nextMoves, nextScore, nextStats);
  };

  const triggerGreaterPowerUpChoice = (option: GreaterAdRewardOption) => {
    const currentSnapshot: ActiveGameSnapshot = {
      levelId: activeLevel.id,
      board,
      movesLeft,
      score,
      objectiveProgress,
      attemptStats,
    };
    onPreserveSnapshot(currentSnapshot);
    setShowAdVault(false);
    onTriggerAd({
      placement: 'rewarded_free_booster',
      format: 'rewarded',
      rewardTitle: `${option.title} Unlocked`,
      rewardSubtitle: option.subtitle,
      levelId: activeLevel.id,
      onComplete: () => {
        onUpdateProfile((prev) => ({
          ...prev,
          coins: prev.coins + (option.grants.coins ?? 0),
          gems: prev.gems + (option.grants.gems ?? 0),
          boosters: {
            hammer: prev.boosters.hammer + (option.grants.hammer ?? 0),
            shuffle: prev.boosters.shuffle + (option.grants.shuffle ?? 0),
            crossBeam: prev.boosters.crossBeam + (option.grants.crossBeam ?? 0),
            colorNova: prev.boosters.colorNova + (option.grants.colorNova ?? 0),
          },
        }));
        soundEngine.playWin();
      },
    });
  };

  const triggerFreePowerUpAd = () => {
    triggerGreaterPowerUpChoice(GREATER_AD_POWERUPS[0]);
  };

  const activateOrBuyPowerUp = (
    kind: 'hammer' | 'crossBeam' | 'colorNova',
    count: number,
    costCoins: number,
    instruction: string,
    label: string
  ) => {
    if (activePowerUp === kind) {
      setActivePowerUp('none');
      setStatusNotice(null);
      return;
    }
    if (count > 0) {
      setActivePowerUp(kind);
      setStatusNotice(instruction);
    } else if (profile.coins >= costCoins) {
      onUpdateProfile((prev) => ({
        ...prev,
        coins: prev.coins - costCoins,
        boosters: { ...prev.boosters, [kind]: prev.boosters[kind] + 1 },
      }));
      setAttemptStats((s) => ({ ...s, coinsSpent: s.coinsSpent + costCoins }));
      soundEngine.playCoin();
      setActivePowerUp(kind);
      setStatusNotice(`Unlocked 1 ${label} (${costCoins} Coins). ${instruction}`);
    } else {
      setShowShop(true);
    }
  };

  const handleUseShuffle = () => {
    setActivePowerUp('none');
    const center = Math.floor(activeLevel.gridSize / 2);
    if (profile.boosters.shuffle > 0) {
      onUpdateProfile((prev) => ({
        ...prev,
        boosters: { ...prev.boosters, shuffle: prev.boosters.shuffle - 1 },
      }));
      setBoard((prev) => shuffleBoard(prev, activeLevel.colorCount));
      setAttemptStats((s) => ({ ...s, boostersUsed: s.boostersUsed + 1 }));
      spawnBoardFx(center, center, { colorHex: '#FBBF24', sparkCount: 14, spreadPx: 96, novaSweep: true });
      soundEngine.playForge();
      setStatusNotice('Board shuffled!');
    } else if (profile.coins >= economy.shuffleCostCoins) {
      onUpdateProfile((prev) => ({
        ...prev,
        coins: prev.coins - economy.shuffleCostCoins,
      }));
      setBoard((prev) => shuffleBoard(prev, activeLevel.colorCount));
      setAttemptStats((s) => ({
        ...s,
        boostersUsed: s.boostersUsed + 1,
        coinsSpent: s.coinsSpent + economy.shuffleCostCoins,
      }));
      spawnBoardFx(center, center, { colorHex: '#FBBF24', sparkCount: 14, spreadPx: 96, novaSweep: true });
      soundEngine.playCoin();
      setStatusNotice(`Board shuffled (-${economy.shuffleCostCoins} Coins).`);
    } else {
      setShowShop(true);
    }
  };

  const handleHint = useCallback(() => {
    const best = findBestHint(board);
    if (best.length > 0) {
      setHintCoords(new Set(best.map(([r, c]) => `${r},${c}`)));
      soundEngine.playPop(3);
    }
  }, [board]);

  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      if (showShop || showLiveOps) {
        if (e.key === 'Escape') {
          setShowShop(false);
          setShowLiveOps(false);
        }
        return;
      }
      if (e.key === 'h' || e.key === 'H') handleHint();
      if (e.key === 'r' || e.key === 'R') resetLevel(activeLevel);
      if (e.key === 'Escape') {
        if (activePowerUp !== 'none') setActivePowerUp('none');
        else onNavigate('LEVELS');
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [activeLevel, handleHint, activePowerUp, onNavigate, resetLevel, showLiveOps, showShop]);

  const unclaimedMilestones =
    LIVEOPS_MILESTONES.filter(
      (m) => profile.liveOpsFlames >= m.flamesRequired && !profile.claimedMilestones.includes(m.id)
    ).length +
    activeHoliday.milestones.filter(
      (m) =>
        (profile.holidayTokens[activeHoliday.id] ?? 0) >= m.tokensRequired &&
        !profile.claimedHolidayMilestones.includes(m.id)
    ).length;

  const starMax = activeLevel.starThresholds[2];
  const scorePct = Math.min(100, Math.round((score / Math.max(1, starMax)) * 100));

  const hasKegHazard = useMemo(() => board.some((row) => row.some((c) => c.kind === 'keg')), [board]);
  const hasAshHazard = useMemo(() => board.some((row) => row.some((c) => c.ashLocked)), [board]);

  return (
    <div className={`min-h-[100dvh] w-full ${equippedThemeMeta.pageBgClass} text-[#F3EFE6] flex flex-col`}>
      {/* Minimal Distraction-Free App Header (iOS / Android Safe-Area Aware) */}
      <header className="w-full pt-safe px-4 sm:px-6 py-2.5 bg-[#111721]/95 border-b border-white/10 flex items-center justify-between gap-3">
        <div className="flex items-center gap-2.5 min-w-0">
          <button
            type="button"
            onClick={() => onNavigate('LEVELS')}
            aria-label="Back to Levels"
            className="inline-flex items-center gap-1.5 px-3 py-2 min-h-[44px] text-xs font-medium text-[#E5DEC9] hover:text-amber-300 bg-[#18202C] border border-white/10 rounded-xl cursor-pointer whitespace-nowrap shrink-0 touch-manipulation"
          >
            <ArrowLeft className="w-4 h-4" />
            <span className="hidden sm:inline">Levels</span>
          </button>

          <div className="truncate">
            <p className="text-sm font-semibold text-[#F7F3EA] truncate">
              Level {activeLevel.id} · {activeLevel.name}
            </p>
            <p className="text-[11px] text-[#A8A095] truncate">
              {activeLevel.gridSize}×{activeLevel.gridSize} Arena · {activeLevel.difficulty}
            </p>
          </div>
        </div>

        <div className="flex items-center gap-2 sm:gap-3 shrink-0">
          <div className="hidden md:flex items-center gap-3.5 px-3 py-1.5 bg-[#161E2A] border border-white/10 rounded-lg text-xs font-mono-num">
            <span className="inline-flex items-center gap-1 text-amber-300">
              <Flame className="w-3.5 h-3.5 text-amber-400" />
              {profile.winStreak}
            </span>
            <span className="inline-flex items-center gap-1">
              <Coins className="w-3.5 h-3.5 text-amber-400" />
              {profile.coins}
            </span>
            <span className="inline-flex items-center gap-1 text-amber-300">
              <Gem className="w-3.5 h-3.5 text-amber-400" />
              {profile.gems}
            </span>
            <span className="inline-flex items-center gap-1">
              <Heart className="w-3.5 h-3.5 text-rose-400" />
              {profile.hearts}
            </span>
          </div>

          <button
            type="button"
            onClick={() => setShowLiveOps(true)}
            className="inline-flex items-center gap-1.5 px-3 py-2 min-h-[40px] text-xs font-medium bg-[#18202C] hover:bg-[#222D3D] border border-white/10 rounded-lg cursor-pointer whitespace-nowrap"
          >
            <Flame className="w-4 h-4 text-amber-400" />
            <span className="hidden sm:inline">Events</span>
            {unclaimedMilestones > 0 && (
              <span className="font-mono-num text-amber-300 font-semibold">({unclaimedMilestones})</span>
            )}
          </button>

          <button
            type="button"
            onClick={() => setShowShop(true)}
            className="inline-flex items-center gap-1.5 px-3 py-2 min-h-[40px] text-xs font-medium bg-[#18202C] hover:bg-[#222D3D] border border-white/10 rounded-lg cursor-pointer whitespace-nowrap"
          >
            <ShoppingBag className="w-4 h-4 text-amber-400" />
            <span className="hidden sm:inline">Shop</span>
          </button>

          <button
            type="button"
            onClick={() => {
              soundEngine.unlock();
              onOpenAudioTheme();
            }}
            aria-label="Relaxing Songs & Theme"
            className="inline-flex items-center gap-1.5 px-2.5 py-2 min-h-[40px] text-xs font-medium text-amber-300 bg-[#18202C] hover:bg-[#222D3D] border border-amber-400/25 rounded-lg cursor-pointer whitespace-nowrap"
          >
            <Music className="w-4 h-4" />
            <span className="hidden sm:inline">Music</span>
          </button>

          <button
            type="button"
            onClick={() => {
              soundEngine.unlock();
              onToggleSound();
            }}
            aria-label={profile.soundEnabled ? 'Mute sound' : 'Unmute sound'}
            className="p-2 min-h-[40px] min-w-[40px] flex items-center justify-center bg-[#18202C] border border-white/10 rounded-lg cursor-pointer"
          >
            {profile.soundEnabled ? (
              <Volume2 className="w-4 h-4 text-amber-400" />
            ) : (
              <VolumeX className="w-4 h-4 text-[#8E877D]" />
            )}
          </button>
        </div>
      </header>

      {/* Spacious Centered Casual Playfield + Right Perimeter */}
      <main className="flex-1 w-full max-w-[1220px] mx-auto px-4 sm:px-6 py-5 grid grid-cols-1 lg:grid-cols-[minmax(0,1fr)_300px] gap-8 items-start">
        {/* Focal Center: Objectives + Board + Power-Ups */}
        <section className="flex flex-col items-center">
          {/* Moves & Goals Bar */}
          <div className="w-full max-w-[560px] mb-3 grid grid-cols-3 gap-3">
            <div className="px-4 py-3 bg-[#141B24] border border-white/10 rounded-xl flex flex-col justify-center">
              <span className="text-[11px] text-[#A8A095]">Moves Left</span>
              <span
                className={`text-3xl font-bold font-mono-num leading-none mt-1 ${
                  movesLeft <= 4 ? 'text-rose-400' : 'text-[#F7F3EA]'
                }`}
              >
                {movesLeft}
              </span>
            </div>

            <div className="col-span-2 px-4 py-3 bg-[#141B24] border border-white/10 rounded-xl flex items-center justify-around gap-2 flex-wrap">
              {activeLevel.objectives.map((obj, idx) => {
                const current = Math.min(obj.target, objectiveProgress[idx] ?? 0);
                const remaining = Math.max(0, obj.target - current);
                const done = remaining === 0;
                return (
                  <div key={idx} className="flex items-center gap-2">
                    <div
                      className={`w-9 h-9 rounded-xl flex items-center justify-center border ${
                        obj.kind === 'color' && obj.color
                          ? `bg-gradient-to-br ${TILE_META[obj.color].bg} ${TILE_META[obj.color].border} text-white`
                          : obj.kind === 'crate'
                          ? 'bg-[#4A3A2E] border-[#D4A373]/60 p-1'
                          : obj.kind === 'keg'
                          ? 'bg-[#451A12] border-amber-500/70 p-0.5'
                          : obj.kind === 'ash'
                          ? 'bg-[#1D2430] border-slate-400/60 text-slate-200'
                          : 'bg-amber-500/20 border-amber-400/60 text-amber-300'
                      }`}
                    >
                      {obj.kind === 'color' && obj.color && (
                        <GlazeGlyph color={obj.color} className="w-5 h-5" />
                      )}
                      {obj.kind === 'crate' && <CrateGlyph hp={2} />}
                      {obj.kind === 'keg' && <EmberKegGlyph fuse={3} />}
                      {obj.kind === 'ash' && <Sparkles className="w-4 h-4 text-slate-300" />}
                      {obj.kind === 'seal' && <Sparkles className="w-4 h-4" />}
                    </div>
                    <div className="leading-tight">
                      <p className="text-[11px] text-[#A8A095]">
                        {obj.kind === 'color' && obj.color
                          ? TILE_META[obj.color].name
                          : obj.kind === 'crate'
                          ? 'Crates'
                          : obj.kind === 'keg'
                          ? 'Ember Kegs'
                          : obj.kind === 'ash'
                          ? 'Ash Veils'
                          : 'Sun-Seals'}
                      </p>
                      <p
                        className={`text-sm font-bold font-mono-num ${
                          done ? 'text-emerald-400' : 'text-[#F7F3EA]'
                        }`}
                      >
                        {done ? 'Done' : remaining}
                      </p>
                    </div>
                  </div>
                );
              })}
            </div>
          </div>

          {/* Mobile-Only Compact Score & Currency Strip */}
          <div className="w-full max-w-[560px] mb-2.5 lg:hidden flex items-center justify-between gap-3 px-3.5 py-2 bg-[#141B24] border border-white/10 rounded-xl text-xs font-mono-num">
            <span className="text-[#A8A095]">
              Score <strong className="text-[#F7F3EA] ml-1">{score.toLocaleString()}</strong>
            </span>
            <div className="flex items-center gap-3">
              <span className="inline-flex items-center gap-1 text-[#F7F3EA]">
                <Coins className="w-3.5 h-3.5 text-amber-400" />
                {profile.coins}
              </span>
              <span className="inline-flex items-center gap-1 text-amber-300">
                <Gem className="w-3.5 h-3.5 text-amber-400" />
                {profile.gems}
              </span>
            </div>
          </div>

          {/* Tip / Active Power-Up Targeting Bar */}
          {statusNotice && (
            <div className="w-full max-w-[560px] mb-3 px-4 py-2 text-xs text-[#E5DEC9] bg-[#161E2A] border border-white/10 rounded-xl flex items-center justify-between gap-2">
              <span>{statusNotice}</span>
              {activePowerUp !== 'none' && (
                <button
                  type="button"
                  onClick={() => {
                    setActivePowerUp('none');
                    setStatusNotice(null);
                  }}
                  className="text-amber-300 hover:text-amber-200 font-semibold whitespace-nowrap cursor-pointer min-h-[36px] px-2"
                >
                  Cancel
                </button>
              )}
            </div>
          )}

          {/* Tactile Ceramic Arena (Styled by Player's Equipped Board Theme) */}
          <div
            className={`relative w-full max-w-[560px] aspect-square rounded-2xl p-2.5 sm:p-4 overflow-hidden border ${equippedThemeMeta.frameClass} ${
              isShaking ? 'animate-board-shake' : ''
            }`}
          >
            {!boardImgFailed ? (
              <img
                src={BOARD_TEXTURE_SRC}
                alt={`${equippedThemeMeta.name} puzzle surface`}
                referrerPolicy="no-referrer"
                onError={() => setBoardImgFailed(true)}
                className="absolute inset-0 w-full h-full object-cover select-none pointer-events-none"
              />
            ) : (
              <div className={`absolute inset-0 bg-gradient-to-br ${equippedThemeMeta.previewGradient}`} />
            )}
            <div className={`absolute inset-0 ${equippedThemeMeta.scrimClass} pointer-events-none`} />
            <div className={`absolute inset-0 ${equippedThemeMeta.boardTintClass} pointer-events-none`} />

            <div className="pointer-events-none absolute inset-x-0 top-6 z-30 flex flex-col items-center gap-1">
              {floatingTexts.map((ft) => (
                <div key={ft.id} className="animate-float-score text-center">
                  <span className="font-mono-num text-xl font-bold text-amber-300 drop-shadow-[0_2px_6px_rgba(0,0,0,0.9)]">
                    {ft.text}
                  </span>
                  {ft.subtext && (
                    <span className="block text-xs font-semibold text-[#F7F3EA] drop-shadow-[0_2px_4px_rgba(0,0,0,0.9)]">
                      {ft.subtext}
                    </span>
                  )}
                </div>
              ))}
            </div>

            <div
              className="relative z-10 w-full h-full grid gap-1 sm:gap-1.5"
              style={{
                gridTemplateColumns: `repeat(${activeLevel.gridSize}, minmax(0, 1fr))`,
                gridTemplateRows: `repeat(${activeLevel.gridSize}, minmax(0, 1fr))`,
              }}
              onMouseLeave={() => setHoveredCoord(null)}
            >
              {board.map((row, r) =>
                row.map((cell, c) => {
                  const key = `${r},${c}`;
                  if (cell.kind === 'void') {
                    return <div key={cell.id} className="rounded-lg bg-black/25" aria-hidden="true" />;
                  }
                  if (cell.kind === 'wall') {
                    return (
                      <div key={cell.id} className="p-0.5 select-none" aria-label="Basalt pillar">
                        <BasaltWallGlyph />
                      </div>
                    );
                  }

                  const isHoveredCluster = hoveredClusterInfo.coords.has(key);
                  const isOriginHover = hoveredCoord?.[0] === r && hoveredCoord?.[1] === c;
                  const isHint = hintCoords.has(key);
                  const isBlast = blastCoords.has(key);
                  const isPowerTargeting = activePowerUp !== 'none';

                  return (
                    <button
                      key={cell.id}
                      type="button"
                      onClick={() => handleCellClick(r, c)}
                      onMouseEnter={() => setHoveredCoord([r, c])}
                      aria-label={
                        cell.kind === 'keg'
                          ? `Ember keg fuse ${cell.kegFuse ?? 3} row ${r + 1} col ${c + 1}`
                          : cell.kind === 'crate'
                          ? `Clay crate HP ${cell.crateHp} row ${r + 1} col ${c + 1}`
                          : `${cell.color ?? 'prism'} tile ${cell.ashLocked ? 'ash locked' : ''} ${
                              cell.special !== 'none' ? cell.special : ''
                            } row ${r + 1} col ${c + 1}`
                      }
                      className={`relative rounded-xl flex items-center justify-center transition-transform duration-150 active:scale-95 select-none touch-manipulation cursor-pointer focus-visible:outline-2 focus-visible:outline-amber-400 ${
                        cell.hasSeal
                          ? cell.sealLit
                            ? 'ring-2 ring-amber-400/80 bg-amber-400/20'
                            : 'ring-1 ring-amber-300/45 bg-amber-500/10'
                          : ''
                      } ${isHint ? 'animate-hint-pulse z-20' : ''} ${
                        isPowerTargeting ? 'hover:scale-105 hover:ring-2 hover:ring-amber-300' : ''
                      }`}
                    >
                      {cell.hasSeal && !cell.sealLit && (
                        <span
                          aria-hidden="true"
                          className="pointer-events-none absolute inset-0.5 rounded-lg border border-dashed border-amber-300/60"
                        />
                      )}

                      {cell.kind === 'keg' ? (
                        <div className="w-full h-full p-0.5">
                          <EmberKegGlyph fuse={cell.kegFuse ?? 3} />
                        </div>
                      ) : cell.kind === 'crate' ? (
                        <div className="w-full h-full p-0.5">
                          <CrateGlyph hp={cell.crateHp} />
                        </div>
                      ) : cell.special === 'prism' ? (
                        <div
                          className={`w-full h-full rounded-xl bg-gradient-to-br from-[#FDE68A] via-[#F59E0B] to-[#B45309] border border-amber-100/90 text-[#12161E] flex items-center justify-center shadow-lg animate-prism-shimmer ${
                            cell.justForged ? 'animate-special-forge' : cell.isNew ? 'animate-tile-drop' : ''
                          } ${isHoveredCluster ? 'scale-105 brightness-110' : ''} ${
                            isBlast ? 'animate-tile-blast' : ''
                          }`}
                        >
                          <SpecialGlyph special="prism" className="w-6 h-6 sm:w-7 sm:h-7" />
                        </div>
                      ) : (
                        <div
                          className={`relative w-full h-full rounded-xl bg-gradient-to-br ${
                            cell.color ? TILE_META[cell.color].bg : 'from-slate-600 to-slate-800'
                          } border ${
                            cell.color ? TILE_META[cell.color].border : 'border-white/20'
                          } ${equippedSkinMeta.tileOverlayClass} text-white flex items-center justify-center shadow-md ${
                            cell.justForged
                              ? 'animate-special-forge ring-2 ring-amber-300'
                              : cell.isNew
                              ? 'animate-tile-drop'
                              : ''
                          } ${
                            isHoveredCluster ? `scale-[1.05] brightness-115 ring-2 ${equippedSkinMeta.ringAccent} z-10` : ''
                          } ${isBlast ? 'animate-tile-blast' : ''}`}
                        >
                          <span
                            aria-hidden="true"
                            className={`pointer-events-none absolute inset-x-1.5 top-1 h-1.5 rounded-full ${equippedSkinMeta.glossClass}`}
                          />

                          {cell.special !== 'none' ? (
                            <SpecialGlyph special={cell.special} className="w-5 h-5 sm:w-6 sm:h-6 drop-shadow" />
                          ) : isOriginHover && hoveredClusterInfo.previewSpecial !== 'none' ? (
                            <SpecialGlyph
                              special={hoveredClusterInfo.previewSpecial}
                              className="w-5 h-5 sm:w-6 sm:h-6 text-amber-100 drop-shadow"
                            />
                          ) : (
                            cell.color && (
                              <GlazeGlyph color={cell.color} className="w-4 h-4 sm:w-5 sm:h-5 opacity-90" />
                            )
                          )}

                          {cell.ashLocked && <AshVeilOverlay />}
                        </div>
                      )}
                    </button>
                  );
                })
              )}

              {/* Cross-Platform GPU-Composited FX Overlay (Shockwaves, Laser Sweeps, Nova Waves, Sparks) */}
              <div className="pointer-events-none absolute inset-0 z-25 overflow-hidden">
                {burstFx.map((fx) => (
                  <React.Fragment key={fx.id}>
                    {fx.novaSweep && (
                      <div
                        className="absolute inset-0 rounded-2xl animate-nova-sweep"
                        style={{
                          background: `radial-gradient(circle at ${fx.xPct}% ${fx.yPct}%, ${fx.colorHex}66 0%, rgba(251,191,36,0.28) 42%, transparent 74%)`,
                        }}
                      />
                    )}
                    {fx.hasShockwave && (
                      <div
                        className="animate-shockwave absolute w-24 h-24 sm:w-28 sm:h-28 rounded-full border-2"
                        style={{
                          left: `${fx.xPct}%`,
                          top: `${fx.yPct}%`,
                          borderColor: fx.colorHex,
                          background: `radial-gradient(circle, ${fx.colorHex}40 0%, transparent 70%)`,
                        }}
                      />
                    )}
                    {fx.laserH && (
                      <div
                        className="animate-laser-h absolute inset-x-0 h-3 sm:h-4 rounded-full"
                        style={{
                          top: `${fx.yPct}%`,
                          background: `linear-gradient(90deg, transparent 0%, ${fx.colorHex} 18%, #FEF3C7 50%, ${fx.colorHex} 82%, transparent 100%)`,
                        }}
                      />
                    )}
                    {fx.laserV && (
                      <div
                        className="animate-laser-v absolute inset-y-0 w-3 sm:w-4 rounded-full"
                        style={{
                          left: `${fx.xPct}%`,
                          background: `linear-gradient(180deg, transparent 0%, ${fx.colorHex} 18%, #FEF3C7 50%, ${fx.colorHex} 82%, transparent 100%)`,
                        }}
                      />
                    )}
                    {fx.sparks.map((sp) => (
                      <span
                        key={sp.id}
                        className="animate-spark-burst absolute rounded-full"
                        style={
                          {
                            left: `${fx.xPct}%`,
                            top: `${fx.yPct}%`,
                            width: `${sp.size}px`,
                            height: `${sp.size}px`,
                            backgroundColor: sp.colorHex,
                            '--tx': `${sp.tx}px`,
                            '--ty': `${sp.ty}px`,
                            '--rot': `${sp.rot}deg`,
                          } as React.CSSProperties
                        }
                      />
                    ))}
                  </React.Fragment>
                ))}
              </div>
            </div>
          </div>

          {/* 4-Power-Up Tactical Dock + Quick Hint/Restart */}
          <div className="w-full max-w-[560px] mt-4 space-y-2">
            <div className="grid grid-cols-2 sm:grid-cols-4 gap-2.5">
              <button
                type="button"
                onClick={() =>
                  activateOrBuyPowerUp(
                    'hammer',
                    profile.boosters.hammer,
                    economy.hammerCostCoins,
                    'Tap any tile, crate, ash veil, or keg to hit it for free.',
                    'Hammer'
                  )
                }
                className={`min-h-[54px] px-3 py-2 rounded-xl border text-xs font-medium flex flex-col items-center justify-center gap-1 transition-all active:scale-95 cursor-pointer ${
                  activePowerUp === 'hammer'
                    ? 'bg-amber-400 text-[#12161E] border-amber-300 font-semibold'
                    : 'bg-[#141B24] hover:bg-[#1C2634] border-white/10 text-[#F3EFE6]'
                }`}
              >
                <Hammer className="w-4 h-4" />
                <span className="whitespace-nowrap">
                  Hammer ({profile.boosters.hammer > 0 ? profile.boosters.hammer : `${economy.hammerCostCoins}c`})
                </span>
              </button>

              <button
                type="button"
                onClick={() =>
                  activateOrBuyPowerUp(
                    'crossBeam',
                    profile.boosters.crossBeam,
                    economy.crossBeamCostCoins,
                    'Tap any cell to fire a full Row + Column Cross Beam blast!',
                    'Cross Beam'
                  )
                }
                className={`min-h-[54px] px-3 py-2 rounded-xl border text-xs font-medium flex flex-col items-center justify-center gap-1 transition-all active:scale-95 cursor-pointer ${
                  activePowerUp === 'crossBeam'
                    ? 'bg-amber-400 text-[#12161E] border-amber-300 font-semibold'
                    : 'bg-[#141B24] hover:bg-[#1C2634] border-amber-400/25 text-[#F3EFE6]'
                }`}
              >
                <Crosshair className="w-4 h-4 text-amber-400" />
                <span className="whitespace-nowrap">
                  Cross Beam (
                  {profile.boosters.crossBeam > 0
                    ? profile.boosters.crossBeam
                    : `${economy.crossBeamCostCoins}c`}
                  )
                </span>
              </button>

              <button
                type="button"
                onClick={() =>
                  activateOrBuyPowerUp(
                    'colorNova',
                    profile.boosters.colorNova,
                    economy.colorNovaCostCoins,
                    'Tap any colored tile to vaporize that entire color across the arena!',
                    'Color Nova'
                  )
                }
                className={`min-h-[54px] px-3 py-2 rounded-xl border text-xs font-medium flex flex-col items-center justify-center gap-1 transition-all active:scale-95 cursor-pointer ${
                  activePowerUp === 'colorNova'
                    ? 'bg-amber-400 text-[#12161E] border-amber-300 font-semibold'
                    : 'bg-[#141B24] hover:bg-[#1C2634] border-amber-400/25 text-[#F3EFE6]'
                }`}
              >
                <Zap className="w-4 h-4 text-amber-400" />
                <span className="whitespace-nowrap">
                  Color Nova (
                  {profile.boosters.colorNova > 0
                    ? profile.boosters.colorNova
                    : `${economy.colorNovaCostCoins}c`}
                  )
                </span>
              </button>

              <button
                type="button"
                onClick={handleUseShuffle}
                className="min-h-[54px] px-3 py-2 rounded-xl bg-[#141B24] hover:bg-[#1C2634] border border-white/10 text-xs font-medium text-[#F3EFE6] flex flex-col items-center justify-center gap-1 transition-all active:scale-95 cursor-pointer"
              >
                <Shuffle className="w-4 h-4 text-amber-400" />
                <span className="whitespace-nowrap">
                  Shuffle (
                  {profile.boosters.shuffle > 0
                    ? profile.boosters.shuffle
                    : `${economy.shuffleCostCoins}c`}
                  )
                </span>
              </button>
            </div>

            <div className="grid grid-cols-3 gap-2">
              <button
                type="button"
                onClick={handleHint}
                className="min-h-[44px] inline-flex items-center justify-center gap-1.5 px-3 py-2 rounded-xl bg-[#141B24] hover:bg-[#1C2634] border border-white/10 text-xs font-medium text-[#E5DEC9] cursor-pointer touch-manipulation"
              >
                <Lightbulb className="w-4 h-4 text-amber-400" />
                <span>Hint</span>
              </button>

              <button
                type="button"
                onClick={() => setShowAdVault(true)}
                className="min-h-[44px] inline-flex items-center justify-center gap-1.5 px-3 py-2 rounded-xl bg-[#192332] hover:bg-[#223044] border border-amber-400/35 text-xs font-semibold text-amber-300 cursor-pointer touch-manipulation"
              >
                <Tv className="w-4 h-4" />
                <span className="truncate">Free Power-Ups</span>
              </button>

              <button
                type="button"
                onClick={() => resetLevel(activeLevel)}
                className="min-h-[44px] inline-flex items-center justify-center gap-1.5 px-3 py-2 rounded-xl bg-[#141B24] hover:bg-[#1C2634] border border-white/10 text-xs font-medium text-[#E5DEC9] cursor-pointer touch-manipulation"
              >
                <RotateCcw className="w-4 h-4 text-[#C8C0B4]" />
                <span>Restart</span>
              </button>
            </div>
          </div>
        </section>

        {/* Right Perimeter: Score, Active Hazard Risk/Reward Guide, Free Power-Up Ad, AdSpace */}
        <aside className="space-y-4">
          <div className="p-4 bg-[#141B24] border border-white/10 rounded-2xl space-y-3">
            <div className="flex items-baseline justify-between">
              <span className="text-xs text-[#A8A095]">Score</span>
              <span className="text-2xl font-bold font-mono-num text-[#F7F3EA]">
                {score.toLocaleString()}
              </span>
            </div>

            <div className="h-2.5 w-full bg-[#0D1219] rounded-full overflow-hidden border border-white/10">
              <div
                className="h-full bg-gradient-to-r from-amber-500 to-amber-300 transition-all duration-200"
                style={{ width: `${scorePct}%` }}
              />
            </div>

            <div className="flex items-center justify-between text-[11px] font-mono-num text-[#A8A095]">
              {activeLevel.starThresholds.map((th, i) => (
                <span key={i} className={score >= th ? 'text-amber-300 font-semibold' : ''}>
                  {i + 1}★ {th}
                </span>
              ))}
            </div>
          </div>

          {(hasKegHazard || hasAshHazard) && (
            <div className="p-4 bg-[#181D27] border border-amber-400/25 rounded-2xl space-y-2.5 text-xs">
              <p className="font-semibold text-amber-300">Arena Risk &amp; Reward</p>
              {hasKegHazard && (
                <p className="text-[#D6CFC2] leading-relaxed">
                  <strong className="text-[#F7F3EA]">Ember Keg:</strong> Detonate before fuse 0 for a
                  free 3×3 blast (+250 pts). Fuse 0 drains 1 Move!
                </p>
              )}
              {hasAshHazard && (
                <p className="text-[#D6CFC2] leading-relaxed">
                  <strong className="text-[#F7F3EA]">Ash Blight:</strong> Spreads +1 tile if ignored
                  on a turn. Clearing Ash grants +120 bonus score!
                </p>
              )}
            </div>
          )}

          <div className="p-4 bg-[#141B24] border border-white/10 rounded-2xl space-y-2 text-xs">
            <p className="font-semibold text-[#F7F3EA]">Special Combos</p>
            <div className="flex justify-between text-[#B5AEA2]">
              <span>5–6 Tiles</span>
              <span className="text-amber-300 font-medium">Line Kiln</span>
            </div>
            <div className="flex justify-between text-[#B5AEA2]">
              <span>7–8 Tiles</span>
              <span className="text-amber-300 font-medium">3×3 Bomb</span>
            </div>
            <div className="flex justify-between text-[#B5AEA2]">
              <span>9+ Tiles</span>
              <span className="text-amber-300 font-medium">Sunstone Prism</span>
            </div>
          </div>

          <button
            type="button"
            onClick={() => setShowAdVault(true)}
            className="w-full min-h-[48px] inline-flex items-center justify-center gap-2 px-4 py-2.5 text-xs font-semibold bg-[#182230] hover:bg-[#223044] border border-amber-400/40 text-amber-300 rounded-xl cursor-pointer"
          >
            <Tv className="w-4 h-4" />
            <span>Watch Ad · Greater Power-Up Vault</span>
          </button>

          <WebRectangleAdSpace
            adConfig={adConfig}
            levelId={activeLevel.id}
            onClickSlot={() => onBannerClick(activeLevel.id)}
            onConfigureAds={() => onNavigate('CREDITS')}
          />
        </aside>
      </main>

      <WebBannerAdSlot
        adConfig={adConfig}
        levelId={activeLevel.id}
        onBannerClick={() => onBannerClick(activeLevel.id)}
        onTriggerBonusAd={triggerFreePowerUpAd}
      />

      {showAdVault && (
        <div
          className="fixed inset-0 z-50 flex items-end sm:items-center justify-center bg-black/80 sm:p-4"
          role="dialog"
          aria-modal="true"
          aria-label="Greater Power-Up Ad Vault"
        >
          <div className="w-full sm:max-w-lg bg-[#141B24] border-t sm:border border-white/12 rounded-t-3xl sm:rounded-2xl p-5 sm:p-6 space-y-4 shadow-2xl pb-safe">
            <div className="flex items-center justify-between gap-3">
              <div>
                <h3 className="font-display text-lg font-bold text-[#F7F3EA]">
                  Watch Ad · Greater Power-Ups
                </h3>
                <p className="text-xs text-[#A8A095] mt-0.5">
                  Your exact board stays saved while you claim high-impact power-ups.
                </p>
              </div>
              <button
                type="button"
                onClick={() => setShowAdVault(false)}
                aria-label="Close ad vault"
                className="min-h-[44px] min-w-[44px] flex items-center justify-center text-[#A8A095] hover:text-white rounded-xl cursor-pointer"
              >
                ×
              </button>
            </div>

            <div className="space-y-2.5">
              {GREATER_AD_POWERUPS.map((opt) => (
                <button
                  key={opt.id}
                  type="button"
                  onClick={() => triggerGreaterPowerUpChoice(opt)}
                  className="w-full p-4 rounded-xl bg-[#18202C] hover:bg-[#222E40] border border-amber-400/30 text-left flex items-center justify-between gap-3 cursor-pointer transition-colors"
                >
                  <div>
                    <p className="text-[11px] font-medium text-amber-300">{opt.badge}</p>
                    <p className="text-sm font-semibold text-[#F7F3EA]">{opt.title}</p>
                    <p className="text-xs text-[#A8A095] mt-0.5">{opt.subtitle}</p>
                  </div>
                  <span className="inline-flex items-center gap-1.5 px-3 py-2 text-xs font-semibold bg-amber-400 text-[#12161E] rounded-lg shrink-0">
                    <Tv className="w-3.5 h-3.5" />
                    <span>Watch</span>
                  </span>
                </button>
              ))}
            </div>
          </div>
        </div>
      )}

      {showShop && (
        <ShopModal
          profile={profile}
          onBuyOffer={onBuyOffer}
          onEquipTheme={onEquipTheme}
          onEquipTileSkin={onEquipTileSkin}
          onEquipTrophy={onEquipTrophy}
          onWatchGreaterPowerUpAd={triggerGreaterPowerUpChoice}
          onClose={() => setShowShop(false)}
        />
      )}

      {showLiveOps && (
        <LiveOpsModal
          profile={profile}
          onClaimMilestone={onClaimMilestone}
          onClaimHolidayMilestone={onClaimHolidayMilestone}
          onSelectHolidayEvent={onSelectHolidayEvent}
          onOpenShopTimed={() => {
            setShowLiveOps(false);
            setShowShop(true);
          }}
          onClose={() => setShowLiveOps(false)}
        />
      )}
    </div>
  );
};
