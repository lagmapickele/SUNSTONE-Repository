export type TileColor = 'cobalt' | 'amber' | 'jade' | 'cinnabar' | 'plum';

export type SpecialType = 'none' | 'line_h' | 'line_v' | 'bomb' | 'prism';

export type CellKind = 'tile' | 'crate' | 'void' | 'wall' | 'keg';

export interface BoardCell {
  id: string;
  row: number;
  col: number;
  kind: CellKind;
  color?: TileColor;
  special: SpecialType;
  crateHp: number; // 0 if not crate, 1 or 2 if crate
  hasSeal: boolean;
  sealLit: boolean;
  ashLocked?: boolean; // Cursed Ash veil over tile/crate — spreads if ignored!
  kegFuse?: number; // Countdown turns for Volatile Ember Keg (disarm = 3x3 blast, 0 = -1 move penalty)
  isNew?: boolean;
  justForged?: boolean;
}

export type ObjectiveKind = 'color' | 'crate' | 'seal' | 'keg' | 'ash';

export interface LevelObjective {
  kind: ObjectiveKind;
  color?: TileColor;
  target: number;
}

export type DifficultyBand = 'Onboarding' | 'Flow' | 'Challenge' | 'Hard Spike' | 'Relief' | 'Boss';

/**
 * Cell code in level layout template:
 * '.' = normal tile
 * 'X' = void (hole)
 * 'W' = indestructible carved basalt wall pillar (alters arena shape & gravity paths)
 * '1' = 1-HP clay crate
 * '2' = 2-HP reinforced clay crate
 * 'S' = normal tile over a gilded Sun-Seal
 * 'C' = 1-HP clay crate over a gilded Sun-Seal
 * 'B' = Volatile Ember Keg (Risk/Reward: disarm for free 3x3 blast; fuse 0 = -1 Move)
 * 'A' = Cursed Ash Veil over tile (Risk/Reward: spreads +1 if no ash cleared on turn; +120 pts when cleared)
 */
export type LayoutCellCode = '.' | 'X' | 'W' | '1' | '2' | 'S' | 'C' | 'B' | 'A';

export interface ChapterMeta {
  id: number;
  name: string;
  themeSubtitle: string;
  startLevel: number;
  endLevel: number;
  mechanicHighlight: string;
  chestCoins: number;
  chestGems: number;
}

export interface LevelConfig {
  id: number;
  chapterId: number;
  name: string;
  subtitle: string;
  difficulty: DifficultyBand;
  gridSize: 6 | 7 | 8;
  colorCount: 4 | 5;
  moves: number;
  targetScore: number;
  starThresholds: [number, number, number];
  objectives: LevelObjective[];
  coinReward: number;
  expectedWinRate: number; // Percentage 0..100 for GD balancing sheet
  ftueTip?: string;
  layout: LayoutCellCode[][];
  isCustom?: boolean;
}

export interface EconomyConfig {
  startingCoins: number;
  startingGems: number;
  hammerCostCoins: number;
  shuffleCostCoins: number;
  crossBeamCostCoins: number;
  colorNovaCostCoins: number;
  extraMovesCostGems: number;
  heartRefillCostGems: number;
  starBonusCoins: number;
  liveOpsFlamePerPop: number;
}

export type AdPlacementType =
  | 'interstitial_transition'
  | 'rewarded_extra_moves'
  | 'rewarded_double_coins'
  | 'rewarded_free_booster'
  | 'rewarded_lucky_wheel'
  | 'rewarded_heart_refill'
  | 'banner_web_slot'
  | 'rectangle_sidebar_slot';

export interface AdConfig {
  enabled: boolean;
  interstitialEnabled: boolean;
  interstitialEveryNLevels: number;
  interstitialSkipAfterSec: number;
  rewardedDurationSec: number;
  bannerEnabled: boolean;
  rectangleAdEnabled: boolean;
  ecpmInterstitialUsd: number;
  ecpmRewardedUsd: number;
  ecpmBannerUsd: number;
  customSponsorName: string;
  customSponsorTagline: string;
  customSponsorUrl: string;
  adsenseClientId: string;
  adsenseBannerSlotId: string;
  adsenseRectSlotId: string;
  adsenseMultiplexSlotId: string;
}

export interface AdImpressionLog {
  id: string;
  timestamp: number;
  placement: AdPlacementType;
  format: 'interstitial' | 'rewarded' | 'banner';
  completed: boolean;
  clicked: boolean;
  estimatedRevenueUsd: number;
  levelId: number;
}

export type BoardThemeId =
  | 'basalt_hearth'
  | 'frostfire_velvet'
  | 'celadon_palace'
  | 'obsidian_gold'
  | 'sakura_terrace';

export type TileSkinId =
  | 'classic_glaze'
  | 'frosted_crystal'
  | 'gilded_porcelain'
  | 'solar_iridescent';

export type TrophyId =
  | 'winter_hearth_chalice'
  | 'lantern_jade_urn'
  | 'sakura_crown_vase'
  | 'ember_keg_cup'
  | 'grand_kiln_trophy';

export type HolidayEventId =
  | 'winter_frostfire'
  | 'lunar_lantern'
  | 'spring_blossom'
  | 'midsummer_solar'
  | 'autumn_harvest';

export interface HolidayMilestone {
  id: string;
  tokensRequired: number;
  label: string;
  rewardType:
    | 'coins'
    | 'gems'
    | 'hammer'
    | 'shuffle'
    | 'crossBeam'
    | 'colorNova'
    | 'theme'
    | 'tileSkin'
    | 'trophy';
  amount: number;
  unlockId?: string;
}

export interface HolidayEventConfig {
  id: HolidayEventId;
  seasonLabel: string;
  name: string;
  tagline: string;
  tokenName: string;
  bonusRule: string;
  bannerSrc: string;
  accentHex: string;
  dateWindowLabel: string;
  endMonthDay: [number, number]; // [month 1..12, day]
  featuredThemeId: BoardThemeId;
  featuredTrophyId: TrophyId;
  milestones: HolidayMilestone[];
}

export type MusicTrackId =
  | 'auto'
  | 'aegean_hearth'
  | 'frostfire_nocturne'
  | 'celadon_rain'
  | 'sakura_twilight';

export interface BoardThemeMeta {
  id: BoardThemeId;
  name: string;
  subtitle: string;
  frameClass: string;
  scrimClass: string;
  pageBgClass: string;
  boardTintClass: string;
  pageAccentClass: string;
  previewGradient: string;
  borderHex: string;
  defaultMusicTrack: Exclude<MusicTrackId, 'auto'>;
}

export interface TileSkinMeta {
  id: TileSkinId;
  name: string;
  subtitle: string;
  tileOverlayClass: string;
  glossClass: string;
  ringAccent: string;
  previewSwatch: string;
}

export interface TrophyMeta {
  id: TrophyId;
  name: string;
  subtitle: string;
  rarity: 'Seasonal' | 'Master' | 'Grand';
  accentHex: string;
}

export interface GreaterAdRewardOption {
  id: string;
  title: string;
  subtitle: string;
  badge: string;
  grants: {
    coins?: number;
    gems?: number;
    hammer?: number;
    shuffle?: number;
    crossBeam?: number;
    colorNova?: number;
  };
}

export interface LiveOpsMilestone {
  id: string;
  flamesRequired: number;
  label: string;
  rewardType: 'coins' | 'gems' | 'hammer' | 'shuffle' | 'crossBeam' | 'colorNova';
  amount: number;
}

export interface DailyQuest {
  id: string;
  title: string;
  metric: 'tiles_popped' | 'specials_forged' | 'levels_won' | 'ads_watched';
  target: number;
  rewardCoins: number;
  rewardGems: number;
}

export type ShopCategory =
  | 'timed_event'
  | 'themes'
  | 'trophies'
  | 'boosters'
  | 'bundles'
  | 'currency';

export interface ShopOffer {
  id: string;
  name: string;
  subtitle: string;
  category: ShopCategory;
  priceLabel: string;
  costType: 'coins' | 'gems' | 'simulated_iap';
  costAmount: number;
  grants: {
    coins?: number;
    gems?: number;
    hammer?: number;
    shuffle?: number;
    crossBeam?: number;
    colorNova?: number;
    hearts?: number;
    themeId?: BoardThemeId;
    tileSkinId?: TileSkinId;
    trophyId?: TrophyId;
  };
  highlightTag?: string;
  holidayEventId?: HolidayEventId;
  timedEndsLabel?: string;
}

export interface LevelRecord {
  stars: number;
  bestScore: number;
}

export interface PlayerProfile {
  coins: number;
  gems: number;
  hearts: number;
  maxHearts: number;
  boosters: {
    hammer: number;
    shuffle: number;
    crossBeam: number;
    colorNova: number;
  };
  ownedThemes: BoardThemeId[];
  equippedTheme: BoardThemeId;
  ownedTileSkins: TileSkinId[];
  equippedTileSkin: TileSkinId;
  ownedTrophies: TrophyId[];
  equippedTrophy: TrophyId | null;
  activeHolidayEventId: HolidayEventId;
  holidayTokens: Record<HolidayEventId, number>;
  claimedHolidayMilestones: string[];
  completedLevels: Record<number, LevelRecord>;
  liveOpsFlames: number;
  claimedMilestones: string[];
  claimedChapterChests: number[];
  winStreak: number;
  bestWinStreak: number;
  levelsPlayedSinceAd: number;
  consecutiveLossesOnLevel: Record<number, number>;
  questProgress: {
    tiles_popped: number;
    specials_forged: number;
    levels_won: number;
    ads_watched: number;
  };
  claimedQuests: string[];
  freeSpinsLeft: number;
  unlockAllSandbox: boolean;
  soundEnabled: boolean;
  musicEnabled: boolean;
  musicVolume: number;
  musicTrack: MusicTrackId;
}

export interface TelemetryEntry {
  id: string;
  timestamp: number;
  levelId: number;
  levelName: string;
  outcome: 'win' | 'loss' | 'quit';
  movesUsed: number;
  movesLeft: number;
  score: number;
  stars: number;
  specialsForged: number;
  chainsTriggered: number;
  boostersUsed: number;
  coinsEarned: number;
  coinsSpent: number;
  gemsSpent: number;
  adTriggered?: boolean;
}

export type AppWorkspace =
  | 'START'
  | 'LEVELS'
  | 'GAME'
  | 'RESULT'
  | 'AD'
  | 'INSTALL'
  | 'CREDITS'
  | 'PRESENTATION'
  | 'BALANCING';

export interface ActiveGameSnapshot {
  levelId: number;
  board: BoardCell[][];
  movesLeft: number;
  score: number;
  objectiveProgress: number[];
  attemptStats: {
    movesUsed: number;
    specialsForged: number;
    chainsTriggered: number;
    boostersUsed: number;
    coinsSpent: number;
    gemsSpent: number;
    adContinued: boolean;
  };
}

export interface GameResultPayload {
  outcome: 'win' | 'out_of_moves';
  level: LevelConfig;
  score: number;
  moveBonus: number;
  movesLeft: number;
  stars: number;
  coinsEarned: number;
  flamesEarned: number;
  doubledClaimed: boolean;
  objectiveProgress: number[];
  adAlreadyUsed: boolean;
  snapshot?: ActiveGameSnapshot;
}
