import React from 'react';
import {
  Check,
  Lock,
  Music,
  Palette,
  Sparkles,
  Volume2,
  VolumeX,
  X,
} from 'lucide-react';
import { BOARD_THEMES } from '../data/holidayEvents';
import { BoardThemeId, MusicTrackId, PlayerProfile } from '../types/game';
import { RELAXING_SONGS, soundEngine } from '../utils/soundEngine';

interface AudioThemeModalProps {
  profile: PlayerProfile;
  onToggleSound: () => void;
  onToggleMusic: () => void;
  onChangeMusicVolume: (volume: number) => void;
  onSelectMusicTrack: (track: MusicTrackId) => void;
  onEquipTheme: (themeId: BoardThemeId) => void;
  onOpenShopThemes?: () => void;
  onClose: () => void;
}

export const AudioThemeModal: React.FC<AudioThemeModalProps> = ({
  profile,
  onToggleSound,
  onToggleMusic,
  onChangeMusicVolume,
  onSelectMusicTrack,
  onEquipTheme,
  onOpenShopThemes,
  onClose,
}) => {
  const activeTheme = BOARD_THEMES[profile.equippedTheme] ?? BOARD_THEMES.basalt_hearth;
  const resolvedTrackId =
    profile.musicTrack === 'auto' ? activeTheme.defaultMusicTrack : profile.musicTrack;
  const currentSong =
    RELAXING_SONGS.find((s) => s.id === resolvedTrackId) ?? RELAXING_SONGS[0];

  return (
    <div
      className="fixed inset-0 z-50 flex items-end sm:items-center justify-center bg-black/80 sm:p-4"
      role="dialog"
      aria-modal="true"
      aria-label="Relaxing Songs & Studio Theme"
    >
      <div className="w-full sm:max-w-xl bg-[#141B24] border-t sm:border border-white/12 rounded-t-3xl sm:rounded-2xl overflow-hidden shadow-2xl max-h-[90dvh] flex flex-col pb-safe">
        <div className="sm:hidden flex justify-center pt-2.5 pb-1">
          <span className="w-10 h-1 rounded-full bg-white/20" aria-hidden="true" />
        </div>

        {/* Header */}
        <div className="flex items-center justify-between px-5 sm:px-6 py-3.5 border-b border-white/10">
          <div className="flex items-center gap-2.5 min-w-0">
            <div className="w-9 h-9 rounded-xl bg-amber-400/15 border border-amber-400/35 flex items-center justify-center text-amber-300 shrink-0">
              <Music className="w-4 h-4" />
            </div>
            <div className="min-w-0">
              <h2 className="font-display text-lg font-bold text-[#F7F3EA] truncate">
                Soothing Songs &amp; Theme
              </h2>
              <p className="text-xs text-[#A8A095] truncate">
                {profile.musicEnabled
                  ? `Playing: ${currentSong.title} (${currentSong.bpm} BPM)`
                  : 'Background music paused'}
              </p>
            </div>
          </div>

          <button
            type="button"
            onClick={onClose}
            aria-label="Close audio and theme settings"
            className="min-h-[44px] min-w-[44px] flex items-center justify-center text-[#A8A095] hover:text-white rounded-xl cursor-pointer"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Body */}
        <div className="overflow-y-auto p-5 sm:p-6 space-y-6">
          {/* Quick Toggles + Volume */}
          <div className="p-4 rounded-2xl bg-[#10161E] border border-white/10 space-y-4">
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
              <button
                type="button"
                onClick={() => {
                  soundEngine.unlock();
                  onToggleMusic();
                }}
                className={`min-h-[46px] px-3.5 py-2.5 rounded-xl border text-xs font-semibold flex items-center justify-between gap-2 cursor-pointer transition-colors ${
                  profile.musicEnabled
                    ? 'bg-amber-400/15 border-amber-400/45 text-amber-200'
                    : 'bg-[#17202C] border-white/10 text-[#A8A095]'
                }`}
              >
                <span className="inline-flex items-center gap-2">
                  <Music className="w-4 h-4 text-amber-400" />
                  <span>Relaxing Music</span>
                </span>
                <span>{profile.musicEnabled ? 'ON' : 'OFF'}</span>
              </button>

              <button
                type="button"
                onClick={() => {
                  soundEngine.unlock();
                  onToggleSound();
                }}
                className={`min-h-[46px] px-3.5 py-2.5 rounded-xl border text-xs font-semibold flex items-center justify-between gap-2 cursor-pointer transition-colors ${
                  profile.soundEnabled
                    ? 'bg-emerald-500/15 border-emerald-400/40 text-emerald-200'
                    : 'bg-[#17202C] border-white/10 text-[#A8A095]'
                }`}
              >
                <span className="inline-flex items-center gap-2">
                  {profile.soundEnabled ? (
                    <Volume2 className="w-4 h-4 text-emerald-400" />
                  ) : (
                    <VolumeX className="w-4 h-4 text-slate-400" />
                  )}
                  <span>Ceramic SFX</span>
                </span>
                <span>{profile.soundEnabled ? 'ON' : 'OFF'}</span>
              </button>
            </div>

            <div className="space-y-1.5">
              <div className="flex items-center justify-between text-xs">
                <span className="text-[#C8C0B4]">Music Volume</span>
                <span className="font-mono-num text-amber-300">
                  {Math.round(profile.musicVolume * 100)}%
                </span>
              </div>
              <input
                type="range"
                min={0}
                max={100}
                value={Math.round(profile.musicVolume * 100)}
                onChange={(e) => {
                  soundEngine.unlock();
                  onChangeMusicVolume(Number(e.target.value) / 100);
                }}
                aria-label="Music volume"
                className="w-full accent-amber-400 cursor-pointer"
              />
            </div>
          </div>

          {/* Relaxing Song Picker */}
          <div className="space-y-2.5">
            <div className="flex items-center justify-between">
              <h3 className="text-xs font-semibold uppercase tracking-wider text-[#C8C0B4]">
                Choose a Relaxing Song
              </h3>
              <span className="text-[11px] text-amber-300">Soothing Offline Synth</span>
            </div>

            <button
              type="button"
              onClick={() => {
                soundEngine.unlock();
                onSelectMusicTrack('auto');
                soundEngine.playUiTap();
              }}
              className={`w-full p-3.5 rounded-xl border text-left flex items-center justify-between gap-3 cursor-pointer transition-colors ${
                profile.musicTrack === 'auto'
                  ? 'bg-amber-400/15 border-amber-400/60'
                  : 'bg-[#18202C] hover:bg-[#202B3B] border-white/10'
              }`}
            >
              <div className="min-w-0">
                <p className="text-sm font-semibold text-[#F7F3EA] flex items-center gap-1.5">
                  <Sparkles className="w-3.5 h-3.5 text-amber-400 shrink-0" />
                  <span>Auto · Match Active Theme</span>
                </p>
                <p className="text-xs text-[#A8A095] mt-0.5 truncate">
                  Plays {RELAXING_SONGS.find((s) => s.id === activeTheme.defaultMusicTrack)?.title} for{' '}
                  {activeTheme.name}
                </p>
              </div>
              {profile.musicTrack === 'auto' && (
                <span className="inline-flex items-center gap-1 text-xs font-semibold text-amber-300 shrink-0">
                  <Check className="w-4 h-4" />
                  <span>Active</span>
                </span>
              )}
            </button>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
              {RELAXING_SONGS.map((song) => {
                const isSelected = profile.musicTrack === song.id;
                const isPlayingNow = resolvedTrackId === song.id && profile.musicEnabled;
                return (
                  <button
                    key={song.id}
                    type="button"
                    onClick={() => {
                      soundEngine.unlock();
                      onSelectMusicTrack(song.id);
                      soundEngine.playUiTap();
                    }}
                    className={`p-3.5 rounded-xl border text-left cursor-pointer transition-colors ${
                      isSelected
                        ? 'bg-[#1E2A3A] border-amber-400/65'
                        : 'bg-[#18202C] hover:bg-[#202B3B] border-white/10'
                    }`}
                  >
                    <div className="flex items-center justify-between gap-2">
                      <span
                        className="text-sm font-semibold text-[#F7F3EA] truncate"
                        style={{ color: isPlayingNow ? song.accentHex : undefined }}
                      >
                        {song.title}
                      </span>
                      <span className="text-[11px] font-mono-num text-[#A8A095] shrink-0">
                        {song.bpm} BPM
                      </span>
                    </div>
                    <p className="text-xs text-[#A8A095] mt-1 leading-relaxed">{song.subtitle}</p>
                    {isPlayingNow && (
                      <p className="text-[11px] font-medium text-emerald-400 mt-1.5">
                        ● Playing smoothly
                      </p>
                    )}
                  </button>
                );
              })}
            </div>
          </div>

          {/* Visual Theme Switcher */}
          <div className="space-y-2.5">
            <div className="flex items-center justify-between">
              <h3 className="text-xs font-semibold uppercase tracking-wider text-[#C8C0B4] flex items-center gap-1.5">
                <Palette className="w-3.5 h-3.5 text-amber-400" />
                <span>Atmosphere &amp; Board Theme</span>
              </h3>
              {onOpenShopThemes && (
                <button
                  type="button"
                  onClick={() => {
                    onClose();
                    onOpenShopThemes();
                  }}
                  className="text-xs font-medium text-amber-300 hover:text-amber-200 cursor-pointer"
                >
                  Unlock More in Shop →
                </button>
              )}
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
              {Object.values(BOARD_THEMES).map((theme) => {
                const owned = profile.ownedThemes.includes(theme.id);
                const equipped = profile.equippedTheme === theme.id;
                return (
                  <button
                    key={theme.id}
                    type="button"
                    onClick={() => {
                      soundEngine.unlock();
                      if (owned) {
                        onEquipTheme(theme.id);
                        soundEngine.playForge();
                      } else if (onOpenShopThemes) {
                        onClose();
                        onOpenShopThemes();
                      }
                    }}
                    className={`p-3 rounded-xl border text-left flex items-center gap-3 cursor-pointer transition-colors ${
                      equipped
                        ? 'bg-[#1D2838] border-amber-400/70'
                        : owned
                        ? 'bg-[#18202C] hover:bg-[#202B3B] border-white/10'
                        : 'bg-[#131922] border-white/8 opacity-85 hover:opacity-100'
                    }`}
                  >
                    <div
                      className={`w-10 h-10 rounded-lg bg-gradient-to-br ${theme.previewGradient} border shrink-0`}
                      style={{ borderColor: theme.borderHex }}
                    />
                    <div className="min-w-0 flex-1">
                      <p className="text-xs font-semibold text-[#F7F3EA] truncate">{theme.name}</p>
                      <p className="text-[11px] text-[#A8A095] truncate">
                        {equipped ? 'Equipped' : owned ? 'Tap to apply' : 'Unlock in Shop'}
                      </p>
                    </div>
                    {equipped ? (
                      <Check className="w-4 h-4 text-amber-400 shrink-0" />
                    ) : !owned ? (
                      <Lock className="w-3.5 h-3.5 text-[#8E877D] shrink-0" />
                    ) : null}
                  </button>
                );
              })}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};
