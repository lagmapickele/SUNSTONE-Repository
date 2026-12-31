import React from 'react';
import {
  CheckCircle2,
  Coins,
  Flame,
  Gem,
  Grid2X2,
  Play,
  RotateCcw,
  Star,
  Tv,
} from 'lucide-react';
import { BOARD_THEMES } from '../data/holidayEvents';
import {
  AdConfig,
  AppWorkspace,
  EconomyConfig,
  GameResultPayload,
  PlayerProfile,
} from '../types/game';
import { SunstoneLogoMark } from './TileGlyph';
import { isValidAdSenseClient, LiveAdSenseSlot, WebMultiplexAdSpace } from './WebAdSystem';

interface ResultScreenProps {
  result: GameResultPayload;
  profile: PlayerProfile;
  economy: EconomyConfig;
  adConfig: AdConfig;
  hasNextLevel: boolean;
  onDoubleRewardAd: () => void;
  onNextLevel: () => void;
  onReplayLevel: () => void;
  onRescueWithAd: () => void;
  onRescueWithGems: () => void;
  onAcceptLossAndRetry: () => void;
  onNavigate: (workspace: AppWorkspace) => void;
}

export const ResultScreen: React.FC<ResultScreenProps> = ({
  result,
  profile,
  economy,
  adConfig,
  hasNextLevel,
  onDoubleRewardAd,
  onNextLevel,
  onReplayLevel,
  onRescueWithAd,
  onRescueWithGems,
  onAcceptLossAndRetry,
  onNavigate,
}) => {
  const isWin = result.outcome === 'win';
  const displayCoins = result.doubledClaimed ? result.coinsEarned * 2 : result.coinsEarned;
  const displayFlames = result.doubledClaimed ? result.flamesEarned * 2 : result.flamesEarned;
  const equippedThemeMeta = BOARD_THEMES[profile.equippedTheme] ?? BOARD_THEMES.basalt_hearth;

  return (
    <div className={`min-h-[100dvh] w-full ${equippedThemeMeta.pageBgClass} text-[#F3EFE6] flex flex-col justify-between`}>
      {/* Calm Header */}
      <header className="pt-safe px-5 sm:px-6 py-4 flex items-center justify-between border-b border-white/10 bg-[#111721]">
        <div className="flex items-center gap-2.5">
          <SunstoneLogoMark className="w-7 h-7" />
          <span className="font-display text-base font-bold tracking-wide text-[#F7F3EA]">
            SUNSTONE
          </span>
        </div>

        <div className="flex items-center gap-4 text-xs font-mono-num">
          <span className="inline-flex items-center gap-1.5 text-[#F7F3EA]">
            <Coins className="w-4 h-4 text-amber-400" />
            {profile.coins}
          </span>
          <span className="inline-flex items-center gap-1.5 text-amber-300">
            <Gem className="w-4 h-4 text-amber-400" />
            {profile.gems}
          </span>
        </div>
      </header>

      {/* Center Stage */}
      <main className="flex-1 flex items-center justify-center px-4 py-10">
        <div className="relative overflow-hidden w-full max-w-lg bg-[#141B24] border border-white/12 rounded-2xl p-7 sm:p-9 text-center shadow-2xl space-y-6">
          {isWin && (
            <div aria-hidden="true" className="pointer-events-none absolute inset-0 overflow-hidden">
              {[
                { left: '12%', cx: '-18px', crot: '-160deg', delay: '0ms', color: '#FBBF24' },
                { left: '24%', cx: '14px', crot: '200deg', delay: '180ms', color: '#3B82F6' },
                { left: '38%', cx: '-22px', crot: '-210deg', delay: '90ms', color: '#10B981' },
                { left: '52%', cx: '18px', crot: '180deg', delay: '260ms', color: '#FDE68A' },
                { left: '66%', cx: '-14px', crot: '-190deg', delay: '140ms', color: '#EF4444' },
                { left: '78%', cx: '20px', crot: '220deg', delay: '320ms', color: '#8B5CF6' },
                { left: '88%', cx: '-16px', crot: '-150deg', delay: '60ms', color: '#FBBF24' },
              ].map((p, idx) => (
                <span
                  key={idx}
                  className="animate-victory-confetti absolute bottom-4 w-2 h-2 rounded-sm"
                  style={
                    {
                      left: p.left,
                      backgroundColor: p.color,
                      animationDelay: p.delay,
                      '--cx': p.cx,
                      '--crot': p.crot,
                    } as React.CSSProperties
                  }
                />
              ))}
            </div>
          )}
          {isWin ? (
            <>
              <div className="relative z-10 space-y-1.5">
                <p className="text-xs font-medium tracking-wider text-amber-400">
                  LEVEL {result.level.id} CLEARED
                </p>
                <h1 className="font-display text-3xl sm:text-4xl font-bold text-[#F7F3EA]">
                  {result.level.name}
                </h1>
              </div>

              {/* Big Star Display */}
              <div className="relative z-10 flex items-center justify-center gap-4 py-2">
                {[1, 2, 3].map((s) => {
                  const earned = result.stars >= s;
                  return (
                    <Star
                      key={s}
                      style={earned ? { animationDelay: `${s * 130}ms` } : undefined}
                      className={`w-12 h-12 transition-transform ${
                        earned
                          ? 'animate-star-slam text-amber-400 fill-amber-400 drop-shadow-[0_0_16px_rgba(251,191,36,0.45)] scale-105'
                          : 'text-white/12'
                      }`}
                    />
                  );
                })}
              </div>

              {/* Clean Score & Reward Breakdown */}
              <div className="grid grid-cols-3 gap-3 py-4 border-y border-white/10 text-xs font-mono-num">
                <div>
                  <p className="text-[#A8A095] font-sans">Final Score</p>
                  <p className="text-xl font-bold text-[#F7F3EA] mt-1">
                    {result.score.toLocaleString()}
                  </p>
                </div>
                <div>
                  <p className="text-[#A8A095] font-sans">Coins</p>
                  <p className="text-xl font-bold text-amber-300 mt-1">+{displayCoins}</p>
                </div>
                <div>
                  <p className="text-[#A8A095] font-sans">Event Flames</p>
                  <p className="text-xl font-bold text-emerald-400 mt-1">+{displayFlames}</p>
                </div>
              </div>

              {/* Win Streak Encouragement */}
              <div className="px-4 py-3 bg-[#10161E] border border-white/8 rounded-xl flex items-center justify-center gap-2.5 text-xs text-[#D6CFC2]">
                <Flame className="w-4 h-4 text-amber-400 shrink-0" />
                <span>
                  Win Streak: <strong className="text-amber-300 font-mono-num">{profile.winStreak}</strong>
                  {profile.winStreak >= 3
                    ? ' — Next board starts with a free Line Kiln + Bomb!'
                    : profile.winStreak === 2
                    ? ' — Next board starts with a free Line Kiln!'
                    : ' — Win one more for a free starter special!'}
                </span>
              </div>

              {/* Voluntary 2x Rewarded Ad CTA */}
              {!result.doubledClaimed ? (
                <button
                  type="button"
                  onClick={onDoubleRewardAd}
                  className="w-full min-h-[48px] inline-flex items-center justify-center gap-2 px-5 py-3 text-sm font-semibold bg-[#1B2636] hover:bg-[#243247] border border-amber-400/45 text-amber-300 rounded-xl cursor-pointer transition-colors"
                >
                  <Tv className="w-4 h-4" />
                  <span>
                    Watch Ad for 2× Rewards (+{result.coinsEarned} Coins)
                  </span>
                </button>
              ) : (
                <p className="inline-flex items-center justify-center gap-1.5 text-xs font-medium text-emerald-400">
                  <CheckCircle2 className="w-4 h-4" />
                  <span>2× Rewards Claimed!</span>
                </p>
              )}

              {/* Primary Next Level + Secondary Controls */}
              <div className="space-y-2.5 pt-1">
                <button
                  type="button"
                  onClick={onNextLevel}
                  className="w-full min-h-[52px] inline-flex items-center justify-center gap-2 px-6 py-3.5 text-base font-semibold bg-amber-400 hover:bg-amber-300 text-[#12161E] rounded-xl cursor-pointer shadow-lg shadow-amber-500/20"
                >
                  <Play className="w-5 h-5 fill-current" />
                  <span>
                    {hasNextLevel
                      ? `Next Level (${result.level.id + 1})`
                      : `Play Endless Level (${result.level.id + 1})`}
                  </span>
                </button>

                <div className="grid grid-cols-2 gap-2.5">
                  <button
                    type="button"
                    onClick={onReplayLevel}
                    className="min-h-[44px] inline-flex items-center justify-center gap-1.5 px-4 py-2.5 text-xs font-medium bg-[#18202C] hover:bg-[#222D3D] border border-white/10 text-[#F3EFE6] rounded-xl cursor-pointer"
                  >
                    <RotateCcw className="w-3.5 h-3.5" />
                    <span>Replay</span>
                  </button>
                  <button
                    type="button"
                    onClick={() => onNavigate('LEVELS')}
                    className="min-h-[44px] inline-flex items-center justify-center gap-1.5 px-4 py-2.5 text-xs font-medium bg-[#18202C] hover:bg-[#222D3D] border border-white/10 text-[#F3EFE6] rounded-xl cursor-pointer"
                  >
                    <Grid2X2 className="w-3.5 h-3.5" />
                    <span>Levels</span>
                  </button>
                </div>
              </div>
            </>
          ) : (
            <>
              <div className="space-y-1.5">
                <p className="text-xs font-medium tracking-wider text-rose-400">
                  {profile.winStreak > 0
                    ? `PROTECT YOUR ${profile.winStreak}-WIN STREAK`
                    : `LEVEL ${result.level.id} · ALMOST THERE`}
                </p>
                <h1 className="font-display text-3xl sm:text-4xl font-bold text-[#F7F3EA]">
                  Out of Moves
                </h1>
                <p className="text-sm text-[#B5AEA2] pt-1">
                  Keep your exact board and continue right where you left off.
                </p>
              </div>

              {/* Remaining Goals Snapshot */}
              <div className="p-4 bg-[#10161E] border border-white/10 rounded-xl flex items-center justify-around gap-3 text-xs font-mono-num">
                {result.level.objectives.map((obj, idx) => {
                  const doneCount = Math.min(obj.target, result.objectiveProgress[idx] ?? 0);
                  const remaining = Math.max(0, obj.target - doneCount);
                  return (
                    <div key={idx}>
                      <p className="text-[#A8A095] font-sans capitalize">
                        {obj.kind === 'color'
                          ? obj.color
                          : obj.kind === 'keg'
                          ? 'Ember Kegs'
                          : obj.kind === 'ash'
                          ? 'Ash Veils'
                          : obj.kind}
                      </p>
                      <p
                        className={`text-base font-bold mt-0.5 ${
                          remaining === 0 ? 'text-emerald-400' : 'text-[#F7F3EA]'
                        }`}
                      >
                        {remaining === 0 ? 'Done' : `${remaining} left`}
                      </p>
                    </div>
                  );
                })}
              </div>

              {/* Rescue CTAs */}
              <div className="space-y-3 pt-1">
                {!result.adAlreadyUsed && (
                  <button
                    type="button"
                    onClick={onRescueWithAd}
                    className="w-full min-h-[52px] inline-flex items-center justify-center gap-2 px-6 py-3.5 text-sm font-semibold bg-amber-400 hover:bg-amber-300 text-[#12161E] rounded-xl cursor-pointer shadow-lg shadow-amber-500/20"
                  >
                    <Tv className="w-4 h-4" />
                    <span>Watch Ad ({adConfig.rewardedDurationSec}s) · +3 Moves Free</span>
                  </button>
                )}

                <button
                  type="button"
                  onClick={onRescueWithGems}
                  className="w-full min-h-[48px] inline-flex items-center justify-center gap-2 px-5 py-3 text-sm font-medium bg-[#1C2634] hover:bg-[#253244] border border-white/12 text-[#F7F3EA] rounded-xl cursor-pointer"
                >
                  <Gem className="w-4 h-4 text-amber-400" />
                  <span>Continue (+5 Moves · {economy.extraMovesCostGems} Gems)</span>
                </button>

                <div className="grid grid-cols-2 gap-2.5 pt-2">
                  <button
                    type="button"
                    onClick={onAcceptLossAndRetry}
                    className="min-h-[44px] inline-flex items-center justify-center gap-1.5 px-4 py-2.5 text-xs font-medium bg-[#18202C] hover:bg-[#222D3D] border border-white/10 text-[#C8C0B4] hover:text-white rounded-xl cursor-pointer"
                  >
                    <RotateCcw className="w-3.5 h-3.5" />
                    <span>Try Again</span>
                  </button>
                  <button
                    type="button"
                    onClick={() => onNavigate('LEVELS')}
                    className="min-h-[44px] inline-flex items-center justify-center gap-1.5 px-4 py-2.5 text-xs font-medium bg-[#18202C] hover:bg-[#222D3D] border border-white/10 text-[#C8C0B4] hover:text-white rounded-xl cursor-pointer"
                  >
                    <Grid2X2 className="w-3.5 h-3.5" />
                    <span>Levels</span>
                  </button>
                </div>
              </div>
            </>
          )}
        </div>
      </main>

      {adConfig.enabled &&
        adConfig.rectangleAdEnabled &&
        isValidAdSenseClient(adConfig.adsenseClientId) &&
        adConfig.adsenseRectSlotId.trim() && (
          <footer className="w-full px-4 pb-safe pb-8">
            <div className="max-w-3xl mx-auto space-y-4">
              <div className="p-3 bg-[#121822] border border-white/10 rounded-2xl">
                <p className="text-[10px] uppercase tracking-wide text-[#8E877D] mb-1.5 text-center">
                  Advertisement
                </p>
                <LiveAdSenseSlot
                  clientId={adConfig.adsenseClientId.trim()}
                  slotId={adConfig.adsenseRectSlotId.trim()}
                  format="auto"
                  minHeightPx={100}
                />
              </div>
              <WebMultiplexAdSpace adConfig={adConfig} title="More Sponsored Picks" />
            </div>
          </footer>
        )}
    </div>
  );
};
