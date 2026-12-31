import React, { useEffect, useState } from 'react';
import {
  Award,
  Calendar,
  Download,
  Flame,
  Grid2X2,
  Music,
  Play,
  Star,
  Volume2,
  VolumeX,
} from 'lucide-react';
import {
  BOARD_THEMES,
  getHolidayCountdownLabel,
  getHolidayEventById,
  TROPHIES,
} from '../data/holidayEvents';
import { AdConfig, AppWorkspace, LevelConfig, PlayerProfile } from '../types/game';
import { RELAXING_SONGS, soundEngine } from '../utils/soundEngine';
import { SunstoneLogoMark, TrophyGlyph } from './TileGlyph';
import { isValidAdSenseClient, LiveAdSenseSlot } from './WebAdSystem';

const TITLE_BACKDROP_SRC = '/src/assets/images/sunstone_title_backdrop_1797066100049.jpg';

interface StartScreenProps {
  profile: PlayerProfile;
  levels: LevelConfig[];
  adConfig: AdConfig;
  onStartPlay: (levelId?: number) => void;
  onNavigate: (workspace: AppWorkspace) => void;
  onToggleSound: () => void;
  onOpenAudioTheme: () => void;
}

export const StartScreen: React.FC<StartScreenProps> = ({
  profile,
  levels,
  adConfig,
  onStartPlay,
  onNavigate,
  onToggleSound,
  onOpenAudioTheme,
}) => {
  const [imgFailed, setImgFailed] = useState(false);

  const mainLevels = levels.filter((l) => !l.isCustom);
  const totalStars = Object.values(profile.completedLevels).reduce((sum, rec) => sum + rec.stars, 0);
  const maxStars = mainLevels.length * 3;
  const completedCount = Object.keys(profile.completedLevels).length;
  const nextLevelId = Math.min(completedCount + 1, mainLevels.length);
  const activeHoliday = getHolidayEventById(profile.activeHolidayEventId);
  const holidayCountdown = getHolidayCountdownLabel(activeHoliday);
  const featuredTrophy = profile.equippedTrophy ? TROPHIES[profile.equippedTrophy] : null;
  const equippedThemeMeta = BOARD_THEMES[profile.equippedTheme] ?? BOARD_THEMES.basalt_hearth;
  const activeSongId =
    profile.musicTrack === 'auto' ? equippedThemeMeta.defaultMusicTrack : profile.musicTrack;
  const activeSong = RELAXING_SONGS.find((s) => s.id === activeSongId) ?? RELAXING_SONGS[0];

  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Enter' || e.key === ' ') {
        e.preventDefault();
        onStartPlay(nextLevelId);
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [nextLevelId, onStartPlay]);

  return (
    <div
      className={`relative min-h-[100dvh] w-full overflow-hidden ${equippedThemeMeta.pageBgClass} flex flex-col justify-between`}
    >
      {/* Full-bleed illustrated key-art backdrop */}
      {!imgFailed ? (
        <img
          src={TITLE_BACKDROP_SRC}
          alt="Mediterranean ceramic kiln workshop at twilight"
          referrerPolicy="no-referrer"
          onError={() => setImgFailed(true)}
          className="absolute inset-0 h-full w-full object-cover object-right select-none"
        />
      ) : (
        <div className="absolute inset-0 bg-[radial-gradient(circle_at_75%_40%,#2a1f16_0%,#0d1219_68%)]" />
      )}

      {/* Theme-tinted ambient scrim for crisp contrast */}
      <div
        className={`absolute inset-0 ${equippedThemeMeta.boardTintClass}`}
        aria-hidden="true"
      />
      <div
        className="absolute inset-0 bg-gradient-to-r from-[#0B0F16]/94 via-[#0B0F16]/78 to-[#0B0F16]/25"
        aria-hidden="true"
      />
      <div
        className="absolute inset-0 bg-gradient-to-t from-[#0B0F16]/90 via-transparent to-[#0B0F16]/45"
        aria-hidden="true"
      />

      {/* Minimal App Top Bar */}
      <header className="relative z-10 flex items-center justify-between gap-2 px-5 sm:px-10 pt-safe pt-5">
        <div className="flex items-center gap-2.5 text-xs text-[#C8C0B4] truncate">
          <span>{equippedThemeMeta.name}</span>
          <span aria-hidden="true">·</span>
          <span className="hidden sm:inline">{mainLevels.length}+ Levels</span>
        </div>

        <div className="flex items-center gap-2 shrink-0">
          <button
            type="button"
            onClick={() => {
              soundEngine.unlock();
              onOpenAudioTheme();
            }}
            className="inline-flex items-center gap-2 px-3.5 py-2 min-h-[44px] text-xs font-medium text-[#E5DEC9] bg-[#161D27]/90 border border-amber-400/30 rounded-xl hover:bg-[#1E2736] transition-colors cursor-pointer whitespace-nowrap"
          >
            <Music className="w-4 h-4 text-amber-400 shrink-0" />
            <span className="hidden sm:inline">
              {profile.musicEnabled ? activeSong.title : 'Songs & Theme'}
            </span>
            <span className="sm:hidden">Music</span>
          </button>

          <button
            type="button"
            onClick={() => {
              soundEngine.unlock();
              onToggleSound();
            }}
            aria-label={profile.soundEnabled ? 'Mute sound effects' : 'Enable sound effects'}
            className="inline-flex items-center gap-2 px-3.5 py-2 min-h-[44px] text-xs font-medium text-[#E5DEC9] bg-[#161D27]/90 border border-white/10 rounded-xl hover:bg-[#1E2736] transition-colors cursor-pointer whitespace-nowrap"
          >
            {profile.soundEnabled ? (
              <Volume2 className="w-4 h-4 text-amber-400" />
            ) : (
              <VolumeX className="w-4 h-4 text-slate-400" />
            )}
            <span className="hidden sm:inline">{profile.soundEnabled ? 'SFX On' : 'Muted'}</span>
          </button>
        </div>
      </header>

      {/* Main Focal Lockup & Casual Player CTAs */}
      <main className="relative z-10 max-w-6xl w-full mx-auto px-5 sm:px-10 py-8 flex-1 flex items-center">
        <div className="max-w-lg w-full">
          <div className="flex items-center gap-4 mb-5">
            <SunstoneLogoMark className="w-16 h-16 shrink-0" />
            <div>
              <p className="text-xs font-medium tracking-widest text-amber-400/90">
                CERAMIC CLUSTER PUZZLE
              </p>
              <h1 className="font-display text-5xl sm:text-6xl font-bold tracking-tight text-[#F7F3EA] leading-none mt-1">
                SUNSTONE
              </h1>
            </div>
          </div>

          <p className="text-base sm:text-lg text-[#D6CFC2] leading-relaxed mb-5">
            Tap matching ceramic glazes, disarm volatile Ember Kegs, stop spreading Ash Blight, and
            celebrate seasonal kiln festivals across {mainLevels.length}+ expanding arenas.
          </p>

          {/* Active Holiday Event & Showcased Trophy Strip */}
          <div className="mb-7 flex flex-wrap items-center gap-4 text-xs text-[#E5DEC9] py-3 border-y border-white/10">
            <button
              type="button"
              onClick={() => onNavigate('LEVELS')}
              className="inline-flex items-center gap-2 text-amber-300 hover:text-amber-200 font-medium cursor-pointer"
            >
              <Calendar className="w-4 h-4 shrink-0" />
              <span>
                {activeHoliday.name} · {holidayCountdown}
              </span>
            </button>

            {featuredTrophy && (
              <>
                <span aria-hidden="true" className="text-white/20">
                  ·
                </span>
                <span className="inline-flex items-center gap-1.5 text-[#F7F3EA]">
                  <TrophyGlyph accentHex={featuredTrophy.accentHex} className="w-4 h-4" />
                  <span>{featuredTrophy.name}</span>
                </span>
              </>
            )}
          </div>

          {/* Dominant Primary Play CTA */}
          <div className="space-y-3 mb-7">
            <button
              type="button"
              onClick={() => {
                soundEngine.unlock();
                soundEngine.playUiTap();
                onStartPlay(nextLevelId);
              }}
              className="w-full sm:w-auto min-w-[240px] min-h-[54px] inline-flex items-center justify-center gap-3 px-8 py-3.5 text-base font-semibold text-[#12161E] bg-amber-400 hover:bg-amber-300 active:scale-[0.99] rounded-xl transition-all cursor-pointer whitespace-nowrap shadow-lg shadow-amber-500/20"
            >
              <Play className="w-5 h-5 fill-current" />
              <span>{completedCount > 0 ? `Continue Level ${nextLevelId}` : 'Start Playing'}</span>
            </button>

            {/* Clean Casual Navigation Row */}
            <div className="grid grid-cols-3 sm:flex sm:flex-wrap items-center gap-2.5 pt-1">
              <button
                type="button"
                onClick={() => onNavigate('LEVELS')}
                className="min-h-[46px] inline-flex items-center justify-center gap-2 px-4 sm:px-5 py-2.5 text-sm font-medium text-[#F3EFE6] bg-[#18202C]/90 hover:bg-[#222D3D] border border-white/12 rounded-xl transition-colors cursor-pointer whitespace-nowrap"
              >
                <Grid2X2 className="w-4 h-4 text-amber-400 shrink-0" />
                <span>Levels</span>
              </button>

              <button
                type="button"
                onClick={() => onNavigate('INSTALL')}
                className="min-h-[46px] inline-flex items-center justify-center gap-2 px-4 sm:px-5 py-2.5 text-sm font-medium text-[#F3EFE6] bg-[#18202C]/90 hover:bg-[#222D3D] border border-white/12 rounded-xl transition-colors cursor-pointer whitespace-nowrap"
              >
                <Download className="w-4 h-4 text-amber-400 shrink-0" />
                <span>Install</span>
              </button>

              <button
                type="button"
                onClick={() => onNavigate('CREDITS')}
                className="min-h-[46px] inline-flex items-center justify-center gap-2 px-4 sm:px-5 py-2.5 text-sm font-medium text-[#C8C0B4] hover:text-[#F7F3EA] bg-[#141B24]/85 hover:bg-[#1D2634] border border-white/10 rounded-xl transition-colors cursor-pointer whitespace-nowrap"
              >
                <Award className="w-4 h-4 text-amber-400/80 shrink-0" />
                <span>Credits</span>
              </button>
            </div>
          </div>

          {/* Unboxed Progress Strip */}
          <div className="flex flex-wrap items-center gap-x-5 gap-y-2 text-xs text-[#C8C0B4] pt-4 border-t border-white/10 font-mono-num">
            <span className="inline-flex items-center gap-1.5">
              <Star className="w-3.5 h-3.5 text-amber-400 fill-amber-400" />
              <strong className="text-[#F7F3EA]">{totalStars}</strong>/{maxStars} Stars
            </span>
            <span aria-hidden="true">·</span>
            <span>
              Cleared <strong className="text-[#F7F3EA]">{completedCount}</strong>/{mainLevels.length}
            </span>
            <span aria-hidden="true">·</span>
            <span className="inline-flex items-center gap-1">
              <Flame className="w-3.5 h-3.5 text-amber-400" />
              Streak <strong className="text-amber-300">{profile.winStreak}</strong>
            </span>
          </div>
        </div>
      </main>

      {/* Accessible Display Ad Strip */}
      {adConfig.enabled &&
        adConfig.bannerEnabled &&
        isValidAdSenseClient(adConfig.adsenseClientId) &&
        adConfig.adsenseBannerSlotId.trim() && (
          <section className="relative z-10 w-full max-w-6xl mx-auto px-5 sm:px-10 pb-3">
            <div className="p-2.5 bg-[#111721]/90 border border-white/10 rounded-xl backdrop-blur-sm">
              <p className="text-[10px] uppercase tracking-wide text-[#8E877D] mb-1">
                Advertisement
              </p>
              <LiveAdSenseSlot
                clientId={adConfig.adsenseClientId.trim()}
                slotId={adConfig.adsenseBannerSlotId.trim()}
                format="auto"
                minHeightPx={72}
              />
            </div>
          </section>
        )}

      {/* Single flat control-hint footer */}
      <footer className="relative z-10 px-5 sm:px-10 pb-safe pb-5 flex flex-wrap items-center justify-between gap-4 text-xs text-[#A8A095]">
        <span>Tap Matching Tiles to Pop · Free Offline &amp; Mobile Ready</span>
        <button
          type="button"
          onClick={() => onNavigate('CREDITS')}
          className="text-[#C8C0B4] hover:text-amber-300 underline underline-offset-2 cursor-pointer"
        >
          Privacy, Terms &amp; Credits
        </button>
      </footer>
    </div>
  );
};
