import React, { useMemo, useState } from 'react';
import {
  ArrowLeft,
  Calendar,
  Check,
  Coins,
  Download,
  Flame,
  Gem,
  Gift,
  Heart,
  Lock,
  Music,
  Play,
  PlusCircle,
  RotateCw,
  ShoppingBag,
  Star,
  Tv,
  Unlock,
  Volume2,
  VolumeX,
} from 'lucide-react';
import { buildChaptersForLevels } from '../data/levelGenerator';
import { DAILY_QUESTS } from '../data/defaultConfig';
import {
  BOARD_THEMES,
  getHolidayCountdownLabel,
  getHolidayEventById,
  TROPHIES,
} from '../data/holidayEvents';
import { AdConfig, AppWorkspace, LevelConfig, PlayerProfile } from '../types/game';
import { soundEngine } from '../utils/soundEngine';
import { TrophyGlyph } from './TileGlyph';
import { WebBannerAdSlot, WebMultiplexAdSpace, WebRectangleAdSpace } from './WebAdSystem';

interface LevelScreenProps {
  levels: LevelConfig[];
  profile: PlayerProfile;
  adConfig: AdConfig;
  onSelectLevel: (levelId: number) => void;
  onGenerateMoreLevels: () => number;
  onClaimChapterChest: (chapterId: number) => void;
  onClaimQuest: (questId: string) => void;
  onSpinWheel: (usedAd: boolean) => { label: string };
  onTriggerAdSpin: () => void;
  onTriggerAdHeartRefill: () => void;
  onBannerClick: (levelId: number) => void;
  onToggleSandboxUnlock: () => void;
  onToggleSound: () => void;
  onOpenAudioTheme: () => void;
  onOpenShop: () => void;
  onOpenLiveOps: () => void;
  onNavigate: (workspace: AppWorkspace) => void;
}

export const LevelScreen: React.FC<LevelScreenProps> = ({
  levels,
  profile,
  adConfig,
  onSelectLevel,
  onGenerateMoreLevels,
  onClaimChapterChest,
  onClaimQuest,
  onSpinWheel,
  onTriggerAdSpin,
  onTriggerAdHeartRefill,
  onBannerClick,
  onToggleSandboxUnlock,
  onToggleSound,
  onOpenAudioTheme,
  onOpenShop,
  onOpenLiveOps,
  onNavigate,
}) => {
  const chapters = useMemo(() => buildChaptersForLevels(levels), [levels]);
  const mainLevels = useMemo(() => levels.filter((l) => !l.isCustom), [levels]);
  const maxMainLevelId = mainLevels.length > 0 ? mainLevels[mainLevels.length - 1].id : 158;

  const completedIds = Object.keys(profile.completedLevels).map(Number);
  const highestCompleted = completedIds.length > 0 ? Math.max(...completedIds) : 0;
  const nextRecommendedLevel = Math.min(maxMainLevelId, highestCompleted + 1);

  const initialChapter =
    chapters.find(
      (ch) => nextRecommendedLevel >= ch.startLevel && nextRecommendedLevel <= ch.endLevel
    )?.id ?? 1;

  const [selectedChapterId, setSelectedChapterId] = useState<number>(initialChapter);
  const [wheelResult, setWheelResult] = useState<string | null>(null);
  const [isSpinning, setIsSpinning] = useState(false);

  const currentChapter = chapters.find((c) => c.id === selectedChapterId) ?? chapters[0];

  const chapterLevels = useMemo(
    () =>
      levels.filter(
        (l) => !l.isCustom && l.id >= currentChapter.startLevel && l.id <= currentChapter.endLevel
      ),
    [levels, currentChapter]
  );

  const chapterStars = chapterLevels.reduce(
    (sum, lvl) => sum + (profile.completedLevels[lvl.id]?.stars ?? 0),
    0
  );
  const chapterMaxStars = chapterLevels.length * 3;
  const chapterCompletedCount = chapterLevels.filter((l) =>
    Boolean(profile.completedLevels[l.id])
  ).length;
  const canClaimChest =
    chapterCompletedCount >= Math.ceil(chapterLevels.length * 0.5) &&
    !profile.claimedChapterChests.includes(currentChapter.id);
  const chestClaimed = profile.claimedChapterChests.includes(currentChapter.id);

  const handleFreeSpin = () => {
    if (isSpinning || profile.freeSpinsLeft <= 0) return;
    setIsSpinning(true);
    setTimeout(() => {
      const res = onSpinWheel(false);
      setWheelResult(res.label);
      setIsSpinning(false);
    }, 480);
  };

  const activeHoliday = getHolidayEventById(profile.activeHolidayEventId);
  const holidayCountdown = getHolidayCountdownLabel(activeHoliday);
  const holidayTokens = profile.holidayTokens[activeHoliday.id] ?? 0;
  const holidayMax = activeHoliday.milestones[activeHoliday.milestones.length - 1].tokensRequired;
  const featuredTrophy = profile.equippedTrophy ? TROPHIES[profile.equippedTrophy] : null;
  const equippedThemeMeta = BOARD_THEMES[profile.equippedTheme] ?? BOARD_THEMES.basalt_hearth;

  return (
    <div className={`min-h-[100dvh] w-full ${equippedThemeMeta.pageBgClass} text-[#F3EFE6] flex flex-col`}>
      {/* Clean Mobile/Desktop App Header */}
      <header className="w-full pt-safe px-4 sm:px-6 py-3 bg-[#111721] border-b border-white/10 flex items-center justify-between gap-3">
        <div className="flex items-center gap-3">
          <button
            type="button"
            onClick={() => onNavigate('START')}
            className="inline-flex items-center gap-2 px-3 py-2 min-h-[40px] text-xs font-medium text-[#E5DEC9] hover:text-amber-300 bg-[#18202C] border border-white/10 rounded-lg cursor-pointer whitespace-nowrap"
          >
            <ArrowLeft className="w-4 h-4" />
            <span>Home</span>
          </button>
          <span className="font-display text-lg font-bold tracking-wide text-[#F7F3EA] hidden sm:inline">
            Select Level
          </span>
        </div>

        {/* Clean Currency Readout */}
        <div className="flex items-center gap-3 sm:gap-4 text-xs font-mono-num">
          <span className="inline-flex items-center gap-1.5 text-[#F7F3EA]">
            <Coins className="w-4 h-4 text-amber-400" />
            {profile.coins}
          </span>
          <span className="inline-flex items-center gap-1.5 text-amber-300">
            <Gem className="w-4 h-4 text-amber-400" />
            {profile.gems}
          </span>
          <span className="inline-flex items-center gap-1.5 text-[#F7F3EA]">
            <Heart className="w-4 h-4 text-rose-400" />
            {profile.hearts}/{profile.maxHearts}
          </span>
        </div>

        {/* Utility Icons */}
        <div className="flex items-center gap-2 shrink-0">
          <button
            type="button"
            onClick={onOpenLiveOps}
            className="inline-flex items-center gap-1.5 px-3 py-2 min-h-[40px] text-xs font-medium bg-[#18202C] hover:bg-[#222D3D] border border-white/10 rounded-lg cursor-pointer whitespace-nowrap"
          >
            <Flame className="w-4 h-4 text-amber-400" />
            <span className="hidden sm:inline">Events</span>
          </button>
          <button
            type="button"
            onClick={onOpenShop}
            className="inline-flex items-center gap-1.5 px-3 py-2 min-h-[40px] text-xs font-medium bg-[#18202C] hover:bg-[#222D3D] border border-white/10 rounded-lg cursor-pointer whitespace-nowrap"
          >
            <ShoppingBag className="w-4 h-4 text-amber-400" />
            <span className="hidden sm:inline">Shop</span>
          </button>
          <button
            type="button"
            onClick={() => onNavigate('INSTALL')}
            aria-label="Install App"
            className="hidden md:inline-flex items-center gap-1.5 px-3 py-2 min-h-[40px] text-xs font-medium text-amber-300 bg-[#18202C] hover:bg-[#222D3D] border border-amber-400/30 rounded-lg cursor-pointer whitespace-nowrap"
          >
            <Download className="w-3.5 h-3.5" />
            <span>Install</span>
          </button>
          <button
            type="button"
            onClick={() => {
              soundEngine.unlock();
              onOpenAudioTheme();
            }}
            aria-label="Relaxing Songs & Theme"
            className="inline-flex items-center gap-1.5 px-3 py-2 min-h-[40px] text-xs font-medium text-amber-300 bg-[#18202C] hover:bg-[#222D3D] border border-amber-400/25 rounded-lg cursor-pointer whitespace-nowrap"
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

      <main className="flex-1 max-w-[1280px] w-full mx-auto px-4 sm:px-6 py-6 space-y-6">
        {/* Top Continue & Win Streak Hero Strip */}
        <section className="p-5 bg-[#141B24] border border-white/10 rounded-2xl flex flex-col md:flex-row md:items-center justify-between gap-4">
          <div className="space-y-1">
            <p className="text-xs font-medium text-amber-400">
              Win Streak: {profile.winStreak} · Best Streak: {profile.bestWinStreak}
            </p>
            <h1 className="font-display text-2xl sm:text-3xl font-bold text-[#F7F3EA]">
              Ready for Level {nextRecommendedLevel}?
            </h1>
            <p className="text-xs text-[#B5AEA2]">
              {profile.winStreak >= 3
                ? 'Streak Bonus Active: You start with a free Line Kiln and Radial Bomb!'
                : profile.winStreak === 2
                ? 'Streak Bonus Active: You start with a free Line Kiln on the board!'
                : 'Win 2 levels in a row to start your next board with free special tiles.'}
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-2.5 shrink-0">
            <button
              type="button"
              onClick={() => onSelectLevel(nextRecommendedLevel)}
              className="min-h-[48px] inline-flex items-center gap-2 px-6 py-3 text-sm font-semibold bg-amber-400 hover:bg-amber-300 text-[#12161E] rounded-xl cursor-pointer whitespace-nowrap shadow-md shadow-amber-500/15"
            >
              <Play className="w-4 h-4 fill-current" />
              <span>Play Level {nextRecommendedLevel}</span>
            </button>

            {profile.hearts < profile.maxHearts && (
              <button
                type="button"
                onClick={onTriggerAdHeartRefill}
                className="min-h-[48px] inline-flex items-center gap-2 px-4 py-3 text-xs font-semibold bg-[#18202C] hover:bg-[#222D3D] border border-rose-400/30 text-rose-300 rounded-xl cursor-pointer whitespace-nowrap"
              >
                <Tv className="w-4 h-4" />
                <span>Watch Ad (+2 Hearts)</span>
              </button>
            )}
          </div>
        </section>

        {/* Active Holiday Event Spotlight & Showcased Trophy */}
        <section className="grid grid-cols-1 md:grid-cols-3 gap-4">
          <button
            type="button"
            onClick={onOpenLiveOps}
            className="md:col-span-2 p-4 sm:p-5 bg-[#141B24] hover:bg-[#19222E] border border-amber-400/30 rounded-2xl text-left flex items-center justify-between gap-4 cursor-pointer transition-colors"
          >
            <div className="space-y-1 min-w-0">
              <p className="text-xs font-medium text-amber-300 flex items-center gap-1.5">
                <Calendar className="w-3.5 h-3.5 shrink-0" />
                <span>
                  {activeHoliday.seasonLabel} · {holidayCountdown}
                </span>
              </p>
              <h2 className="font-display text-lg sm:text-xl font-bold text-[#F7F3EA] truncate">
                {activeHoliday.name}
              </h2>
              <p className="text-xs text-[#A8A095] line-clamp-1">{activeHoliday.bonusRule}</p>
            </div>
            <div className="text-right shrink-0">
              <p className="font-mono-num text-base font-bold text-amber-300">
                {holidayTokens}/{holidayMax}
              </p>
              <p className="text-[11px] text-[#A8A095]">View Event →</p>
            </div>
          </button>

          <button
            type="button"
            onClick={onOpenShop}
            className="p-4 sm:p-5 bg-[#141B24] hover:bg-[#19222E] border border-white/10 rounded-2xl text-left flex items-center gap-3.5 cursor-pointer transition-colors"
          >
            <div className="w-12 h-12 rounded-xl bg-[#10161E] border border-white/10 flex items-center justify-center shrink-0">
              <TrophyGlyph accentHex={featuredTrophy?.accentHex ?? '#FBBF24'} className="w-8 h-8" />
            </div>
            <div className="min-w-0">
              <p className="text-[11px] text-amber-300 font-medium">Workshop &amp; Trophies</p>
              <p className="text-sm font-semibold text-[#F7F3EA] truncate">
                {featuredTrophy ? featuredTrophy.name : 'Skins, Themes & Timed Goods'}
              </p>
              <p className="text-xs text-[#A8A095] mt-0.5">
                {profile.ownedTrophies.length} Trophies · {profile.ownedThemes.length} Themes
              </p>
            </div>
          </button>
        </section>

        {/* Horizontal Chapter Selector */}
        <section className="space-y-2">
          <div className="flex flex-wrap items-center justify-between gap-2 text-xs text-[#A8A095]">
            <span>
              Choose a Chapter ({chapters.length} Chapters · {mainLevels.length} Levels)
            </span>
            <div className="flex items-center gap-4">
              <button
                type="button"
                onClick={() => {
                  const newChapterId = onGenerateMoreLevels();
                  setSelectedChapterId(newChapterId);
                }}
                className="inline-flex items-center gap-1.5 text-emerald-300 hover:text-emerald-200 font-medium cursor-pointer"
              >
                <PlusCircle className="w-3.5 h-3.5" />
                <span>+ Add 10 More Levels</span>
              </button>
              <button
                type="button"
                onClick={onToggleSandboxUnlock}
                className="inline-flex items-center gap-1.5 text-amber-300 hover:text-amber-200 font-medium cursor-pointer"
              >
                {profile.unlockAllSandbox ? <Unlock className="w-3.5 h-3.5" /> : <Lock className="w-3.5 h-3.5" />}
                <span>
                  {profile.unlockAllSandbox
                    ? `All ${mainLevels.length} Unlocked`
                    : 'Sequential Mode'}
                </span>
              </button>
            </div>
          </div>

          <div className="flex items-center gap-2 overflow-x-auto pb-2">
            {chapters.map((ch) => {
              const isSelected = ch.id === selectedChapterId;
              return (
                <button
                  key={ch.id}
                  type="button"
                  onClick={() => setSelectedChapterId(ch.id)}
                  className={`min-h-[44px] px-4 py-2 rounded-xl border text-xs font-medium transition-colors cursor-pointer whitespace-nowrap shrink-0 ${
                    isSelected
                      ? 'bg-amber-400 text-[#12161E] border-amber-300 font-semibold'
                      : 'bg-[#141B24] hover:bg-[#1C2634] border-white/10 text-[#C8C0B4]'
                  }`}
                >
                  Ch.{ch.id} · Lv.{ch.startLevel}–{ch.endLevel}
                </button>
              );
            })}
          </div>
        </section>

        {/* Main Content Grid: Chapter Levels (Left 8 cols) + Casual Bonuses & AdSpace (Right 4 cols) */}
        <section className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
          {/* Left: Big, Tactile Level Grid */}
          <div className="lg:col-span-8 p-5 sm:p-6 bg-[#141B24] border border-white/10 rounded-2xl space-y-5">
            <div className="flex flex-wrap items-center justify-between gap-4 pb-4 border-b border-white/10">
              <div>
                <h2 className="font-display text-xl sm:text-2xl font-bold text-[#F7F3EA]">
                  {currentChapter.name}
                </h2>
                <p className="text-xs text-[#A8A095] mt-0.5">
                  {currentChapter.mechanicHighlight} ·{' '}
                  <span className="font-mono-num text-amber-300">
                    {chapterStars}/{chapterMaxStars} Stars
                  </span>
                </p>
              </div>

              {chestClaimed ? (
                <span className="inline-flex items-center gap-1.5 text-xs font-semibold text-emerald-400">
                  <Check className="w-4 h-4" />
                  Chapter Chest Claimed
                </span>
              ) : (
                <button
                  type="button"
                  disabled={!canClaimChest}
                  onClick={() => onClaimChapterChest(currentChapter.id)}
                  className="min-h-[42px] inline-flex items-center gap-2 px-4 py-2 text-xs font-semibold rounded-xl bg-amber-400 hover:bg-amber-300 text-[#12161E] disabled:bg-[#1D2634] disabled:text-[#8E877D] disabled:cursor-not-allowed cursor-pointer whitespace-nowrap"
                >
                  <Gift className="w-4 h-4" />
                  <span>
                    Chest (+{currentChapter.chestCoins} Coins · +{currentChapter.chestGems} Gems)
                  </span>
                </button>
              )}
            </div>

            <div className="grid grid-cols-2 sm:grid-cols-4 md:grid-cols-5 gap-3">
              {chapterLevels.map((lvl) => {
                const rec = profile.completedLevels[lvl.id];
                const unlocked =
                  profile.unlockAllSandbox || lvl.id === 1 || lvl.id <= highestCompleted + 1;
                const isBoss = lvl.difficulty === 'Boss';
                const isHard = lvl.difficulty === 'Hard Spike';
                const isCurrent = lvl.id === nextRecommendedLevel;

                return (
                  <button
                    key={lvl.id}
                    type="button"
                    disabled={!unlocked}
                    onClick={() => onSelectLevel(lvl.id)}
                    className={`p-4 rounded-xl border text-left transition-all flex flex-col justify-between gap-3 min-h-[116px] ${
                      !unlocked
                        ? 'bg-[#10151D] border-white/5 text-[#66605A] cursor-not-allowed'
                        : isCurrent
                        ? 'bg-amber-400/15 hover:bg-amber-400/22 border-amber-400/70 text-[#F7F3EA] cursor-pointer'
                        : isBoss
                        ? 'bg-[#201920] hover:bg-[#2A2029] border-amber-400/40 text-[#F7F3EA] cursor-pointer'
                        : isHard
                        ? 'bg-[#1D1820] hover:bg-[#261E2B] border-rose-400/30 text-[#F7F3EA] cursor-pointer'
                        : 'bg-[#18202C] hover:bg-[#222D3D] border-white/10 text-[#F7F3EA] cursor-pointer'
                    }`}
                  >
                    <div className="flex items-center justify-between gap-1">
                      <span className="font-mono-num text-xl font-bold">{lvl.id}</span>
                      {!unlocked ? (
                        <Lock className="w-4 h-4 text-[#66605A]" />
                      ) : isBoss ? (
                        <span className="text-[11px] font-semibold text-amber-300">Boss</span>
                      ) : isHard ? (
                        <span className="text-[11px] font-medium text-rose-300">Hard</span>
                      ) : null}
                    </div>

                    <p className="text-xs text-[#C8C0B4] line-clamp-1">{lvl.name}</p>
                    <p className="text-[10px] font-mono-num text-[#8E877D]">
                      {lvl.gridSize}×{lvl.gridSize} Arena
                    </p>

                    <div className="flex items-center gap-0.5">
                      {[1, 2, 3].map((s) => (
                        <Star
                          key={s}
                          className={`w-4 h-4 ${
                            (rec?.stars ?? 0) >= s
                              ? 'text-amber-400 fill-amber-400'
                              : 'text-white/15'
                          }`}
                        />
                      ))}
                    </div>
                  </button>
                );
              })}
            </div>
          </div>

          {/* Right: Daily Lucky Wheel, Daily Quests & Sidebar AdSpace */}
          <aside className="lg:col-span-4 space-y-5">
            {/* Lucky Wheel */}
            <div className="p-5 bg-[#141B24] border border-white/10 rounded-2xl space-y-3">
              <div>
                <h3 className="text-base font-semibold text-[#F7F3EA]">Daily Lucky Wheel</h3>
                <p className="text-xs text-[#A8A095] mt-1">
                  Spin for bonus Coins, Gems, Hammers, or Shuffles.
                </p>
              </div>

              {wheelResult && (
                <div className="px-3.5 py-2.5 text-xs text-amber-200 bg-amber-500/12 border border-amber-400/30 rounded-lg">
                  You won: <strong>{wheelResult}</strong>
                </div>
              )}

              {profile.freeSpinsLeft > 0 ? (
                <button
                  type="button"
                  disabled={isSpinning}
                  onClick={handleFreeSpin}
                  className="w-full min-h-[44px] inline-flex items-center justify-center gap-2 px-4 py-2.5 text-xs font-semibold bg-amber-400 hover:bg-amber-300 text-[#12161E] rounded-xl cursor-pointer disabled:opacity-60"
                >
                  <RotateCw className={`w-4 h-4 ${isSpinning ? 'animate-spin' : ''}`} />
                  <span>Free Daily Spin ({profile.freeSpinsLeft})</span>
                </button>
              ) : (
                <button
                  type="button"
                  onClick={onTriggerAdSpin}
                  className="w-full min-h-[44px] inline-flex items-center justify-center gap-2 px-4 py-2.5 text-xs font-semibold bg-amber-400 hover:bg-amber-300 text-[#12161E] rounded-xl cursor-pointer"
                >
                  <Tv className="w-4 h-4" />
                  <span>Watch Ad for Extra Spin</span>
                </button>
              )}
            </div>

            {/* Daily Quests */}
            <div className="p-5 bg-[#141B24] border border-white/10 rounded-2xl space-y-3">
              <h3 className="text-base font-semibold text-[#F7F3EA]">Daily Quests</h3>
              <div className="space-y-2.5">
                {DAILY_QUESTS.map((q) => {
                  const current = Math.min(q.target, profile.questProgress[q.metric]);
                  const done = current >= q.target;
                  const claimed = profile.claimedQuests.includes(q.id);
                  const pct = Math.round((current / q.target) * 100);

                  return (
                    <div
                      key={q.id}
                      className="p-3 bg-[#18202C] border border-white/8 rounded-xl space-y-2"
                    >
                      <div className="flex items-start justify-between gap-2">
                        <div>
                          <p className="text-xs font-medium text-[#F7F3EA]">{q.title}</p>
                          <p className="text-[11px] font-mono-num text-[#A8A095] mt-0.5">
                            {current}/{q.target} · +{q.rewardCoins} Coins
                          </p>
                        </div>
                        {claimed ? (
                          <span className="text-xs text-emerald-400 font-medium">Claimed</span>
                        ) : done ? (
                          <button
                            type="button"
                            onClick={() => onClaimQuest(q.id)}
                            className="px-3 py-1.5 text-xs font-semibold bg-amber-400 hover:bg-amber-300 text-[#12161E] rounded-lg cursor-pointer"
                          >
                            Claim
                          </button>
                        ) : (
                          <span className="text-xs font-mono-num text-[#8E877D]">{pct}%</span>
                        )}
                      </div>
                      <div className="h-1.5 w-full bg-[#0D1219] rounded-full overflow-hidden">
                        <div className="h-full bg-amber-400" style={{ width: `${pct}%` }} />
                      </div>
                    </div>
                  );
                })}
              </div>
            </div>

            {/* 300x250 Sidebar AdSpace */}
            <WebRectangleAdSpace
              adConfig={adConfig}
              levelId={nextRecommendedLevel}
              onClickSlot={() => onBannerClick(nextRecommendedLevel)}
              onConfigureAds={() => onNavigate('CREDITS')}
            />
          </aside>
        </section>

        {/* Full-Width Multiplex (autorelaxed) Discovery Ad Unit */}
        <WebMultiplexAdSpace adConfig={adConfig} title="Sponsored Recommendations" />
      </main>

      {/* Clean Bottom Leaderboard Web AdSpace */}
      <WebBannerAdSlot
        adConfig={adConfig}
        levelId={nextRecommendedLevel}
        onBannerClick={() => onBannerClick(nextRecommendedLevel)}
        onTriggerBonusAd={onTriggerAdSpin}
      />
    </div>
  );
};
