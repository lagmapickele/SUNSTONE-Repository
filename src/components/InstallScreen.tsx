import React, { useState } from 'react';
import {
  ArrowLeft,
  CheckCircle2,
  Download,
  Monitor,
  Play,
  Share,
  Smartphone,
  Sparkles,
  Wifi,
  WifiOff,
} from 'lucide-react';
import { useOnlineStatus, usePWAInstall } from '../hooks/usePWAInstall';
import { AdConfig, AppWorkspace } from '../types/game';
import { SunstoneLogoMark } from './TileGlyph';
import { WebMultiplexAdSpace } from './WebAdSystem';

interface InstallScreenProps {
  adConfig: AdConfig;
  onNavigate: (workspace: AppWorkspace) => void;
  onStartPlay: () => void;
}

export const InstallScreen: React.FC<InstallScreenProps> = ({
  adConfig,
  onNavigate,
  onStartPlay,
}) => {
  const { isInstallable, isInstalled, isIOS, install } = usePWAInstall();
  const isOnline = useOnlineStatus();
  const [installFeedback, setInstallFeedback] = useState<string | null>(null);
  const [isPrompting, setIsPrompting] = useState(false);

  const handleInstallClick = async () => {
    setIsPrompting(true);
    setInstallFeedback(null);
    try {
      const accepted = await install();
      if (accepted) {
        setInstallFeedback('Sunstone has been added to your device!');
      } else {
        setInstallFeedback('Installation was dismissed — you can install anytime from here.');
      }
    } finally {
      setIsPrompting(false);
    }
  };

  return (
    <div className="min-h-[100dvh] w-full bg-[#0D1219] text-[#F3EFE6] flex flex-col justify-between">
      {/* Clean Header */}
      <header className="w-full pt-safe px-5 sm:px-8 py-4 bg-[#111721] border-b border-white/10 flex items-center justify-between gap-4">
        <button
          type="button"
          onClick={() => onNavigate('START')}
          className="inline-flex items-center gap-2 px-3.5 py-2 min-h-[44px] text-sm font-medium text-[#E5DEC9] hover:text-amber-300 bg-[#18202C] border border-white/10 rounded-xl transition-colors cursor-pointer whitespace-nowrap"
        >
          <ArrowLeft className="w-4 h-4" />
          <span>Home</span>
        </button>

        <div className="flex items-center gap-2.5">
          <SunstoneLogoMark className="w-7 h-7" />
          <span className="font-display text-base font-bold tracking-wide text-[#F7F3EA]">
            SUNSTONE
          </span>
        </div>

        <div className="flex items-center gap-1.5 text-xs text-[#A8A095]">
          {isOnline ? (
            <>
              <Wifi className="w-4 h-4 text-emerald-400" />
              <span className="hidden sm:inline">Online</span>
            </>
          ) : (
            <>
              <WifiOff className="w-4 h-4 text-amber-400" />
              <span className="hidden sm:inline text-amber-300">Offline Ready</span>
            </>
          )}
        </div>
      </header>

      {/* Main Content */}
      <main className="flex-1 w-full max-w-2xl mx-auto px-5 py-10 flex flex-col justify-center gap-8">
        {/* Hero Block */}
        <section className="text-center space-y-4">
          <div className="inline-flex items-center justify-center w-20 h-20 rounded-2xl bg-[#141B24] border border-amber-400/25 shadow-xl mx-auto">
            <SunstoneLogoMark className="w-12 h-12" />
          </div>
          <div className="space-y-2">
            <p className="text-xs font-medium tracking-widest uppercase text-amber-400">
              Install Web App
            </p>
            <h1 className="font-display text-3xl sm:text-4xl font-bold text-[#F7F3EA]">
              Play Sunstone Like a Native App
            </h1>
            <p className="text-sm sm:text-base text-[#C8C0B4] max-w-lg mx-auto leading-relaxed">
              Add Sunstone to your Android or iPhone/iPad home screen for full-screen native-style
              launches and uninterrupted 158+ &amp; endless puzzle sessions — even offline.
            </p>
          </div>
        </section>

        {/* Smart Platform Install Card */}
        <section className="p-6 sm:p-8 bg-[#141B24] border border-white/12 rounded-2xl shadow-xl space-y-5">
          {isInstalled ? (
            <div className="text-center space-y-4">
              <div className="inline-flex items-center justify-center w-14 h-14 rounded-2xl bg-emerald-500/15 border border-emerald-400/30 mx-auto">
                <CheckCircle2 className="w-7 h-7 text-emerald-400" />
              </div>
              <div className="space-y-1">
                <h2 className="text-xl font-semibold text-[#F7F3EA]">
                  Sunstone Is Already Installed
                </h2>
                <p className="text-sm text-[#B5AEA2]">
                  You are running the standalone app experience with offline puzzle caching active.
                </p>
              </div>
              <button
                type="button"
                onClick={onStartPlay}
                className="w-full sm:w-auto min-w-[220px] min-h-[50px] inline-flex items-center justify-center gap-2.5 px-7 py-3 text-base font-semibold text-[#12161E] bg-amber-400 hover:bg-amber-300 rounded-xl transition-colors cursor-pointer"
              >
                <Play className="w-5 h-5 fill-current" />
                <span>Start Playing</span>
              </button>
            </div>
          ) : isInstallable ? (
            <div className="text-center space-y-5">
              <div className="space-y-1.5">
                <h2 className="text-xl font-semibold text-[#F7F3EA]">Ready for One-Tap Install</h2>
                <p className="text-sm text-[#B5AEA2]">
                  No app store download needed. Uses less than 3 MB and keeps all your stars, coins,
                  and win streaks synced on this device.
                </p>
              </div>

              <button
                type="button"
                disabled={isPrompting}
                onClick={handleInstallClick}
                className="w-full min-h-[54px] inline-flex items-center justify-center gap-3 px-6 py-3.5 text-base font-semibold text-[#12161E] bg-amber-400 hover:bg-amber-300 disabled:opacity-60 rounded-xl transition-colors cursor-pointer shadow-lg shadow-amber-500/20"
              >
                <Download className="w-5 h-5" />
                <span>{isPrompting ? 'Opening Install Prompt...' : 'Install Sunstone Now'}</span>
              </button>

              {installFeedback && (
                <p className="text-xs text-amber-300">{installFeedback}</p>
              )}
            </div>
          ) : isIOS ? (
            <div className="space-y-5">
              <div className="flex items-center gap-3">
                <Smartphone className="w-6 h-6 text-amber-400 shrink-0" />
                <div>
                  <h2 className="text-lg font-semibold text-[#F7F3EA]">
                    Install on iPhone or iPad (Safari)
                  </h2>
                  <p className="text-xs text-[#A8A095]">
                    Follow these three quick steps to add Sunstone to your Home Screen:
                  </p>
                </div>
              </div>

              <ol className="space-y-3 text-sm text-[#E5DEC9]">
                <li className="flex items-start gap-3 p-3.5 bg-[#0D1219] border border-white/10 rounded-xl">
                  <span className="font-mono-num text-amber-400 font-bold shrink-0">01</span>
                  <span>
                    Tap the <strong className="text-[#F7F3EA] inline-flex items-center gap-1"><Share className="w-3.5 h-3.5 text-amber-400" /> Share</strong> button in Safari&apos;s bottom toolbar.
                  </span>
                </li>
                <li className="flex items-start gap-3 p-3.5 bg-[#0D1219] border border-white/10 rounded-xl">
                  <span className="font-mono-num text-amber-400 font-bold shrink-0">02</span>
                  <span>
                    Scroll down the menu and tap <strong className="text-[#F7F3EA]">Add to Home Screen</strong>.
                  </span>
                </li>
                <li className="flex items-start gap-3 p-3.5 bg-[#0D1219] border border-white/10 rounded-xl">
                  <span className="font-mono-num text-amber-400 font-bold shrink-0">03</span>
                  <span>
                    Tap <strong className="text-[#F7F3EA]">Add</strong> in the top-right corner, then open Sunstone from your Home Screen.
                  </span>
                </li>
              </ol>
            </div>
          ) : (
            <div className="space-y-5">
              <div className="flex items-center gap-3">
                <Monitor className="w-6 h-6 text-amber-400 shrink-0" />
                <div>
                  <h2 className="text-lg font-semibold text-[#F7F3EA]">
                    Install From Your Browser Toolbar
                  </h2>
                  <p className="text-xs text-[#A8A095]">
                    Your browser lets you save Sunstone as an instant desktop or mobile app:
                  </p>
                </div>
              </div>

              <ol className="space-y-3 text-sm text-[#E5DEC9]">
                <li className="flex items-start gap-3 p-3.5 bg-[#0D1219] border border-white/10 rounded-xl">
                  <span className="font-mono-num text-amber-400 font-bold shrink-0">01</span>
                  <span>
                    Look for the <strong className="text-[#F7F3EA]">Install</strong> icon on the right side of Chrome or Edge&apos;s address bar.
                  </span>
                </li>
                <li className="flex items-start gap-3 p-3.5 bg-[#0D1219] border border-white/10 rounded-xl">
                  <span className="font-mono-num text-amber-400 font-bold shrink-0">02</span>
                  <span>
                    Or open your browser menu and choose <strong className="text-[#F7F3EA]">Save and Share → Install Sunstone</strong> (or <strong className="text-[#F7F3EA]">Add to Home Screen</strong> on Android).
                  </span>
                </li>
              </ol>

              <div className="pt-2 flex flex-wrap items-center justify-between gap-3">
                <span className="text-xs text-[#A8A095]">
                  Prefer not to install? Every level works directly in your browser.
                </span>
                <button
                  type="button"
                  onClick={onStartPlay}
                  className="min-h-[44px] inline-flex items-center justify-center gap-2 px-5 py-2.5 text-sm font-semibold text-[#12161E] bg-amber-400 hover:bg-amber-300 rounded-xl transition-colors cursor-pointer whitespace-nowrap"
                >
                  <Play className="w-4 h-4 fill-current" />
                  <span>Play in Browser</span>
                </button>
              </div>
            </div>
          )}
        </section>

        {/* Three Calm Player Benefits */}
        <section className="grid grid-cols-1 sm:grid-cols-3 gap-4">
          <div className="p-4 bg-[#141B24] border border-white/10 rounded-xl space-y-1.5">
            <WifiOff className="w-5 h-5 text-amber-400" />
            <h3 className="text-sm font-semibold text-[#F7F3EA]">Play Offline</h3>
            <p className="text-xs text-[#A8A095] leading-relaxed">
              All 158+ puzzle boards, seasonal themes, and sound effects load smoothly offline.
            </p>
          </div>
          <div className="p-4 bg-[#141B24] border border-white/10 rounded-xl space-y-1.5">
            <Smartphone className="w-5 h-5 text-amber-400" />
            <h3 className="text-sm font-semibold text-[#F7F3EA]">iOS &amp; Android Ready</h3>
            <p className="text-xs text-[#A8A095] leading-relaxed">
              Edge-to-edge safe-area framing tailored for iOS Safari Home Screen and Android TWA.
            </p>
          </div>
          <div className="p-4 bg-[#141B24] border border-white/10 rounded-xl space-y-1.5">
            <Sparkles className="w-5 h-5 text-amber-400" />
            <h3 className="text-sm font-semibold text-[#F7F3EA]">Saved Automatically</h3>
            <p className="text-xs text-[#A8A095] leading-relaxed">
              Stars, trophies, unlocked skins, holiday tokens, and boosters stay saved locally.
            </p>
          </div>
        </section>

        <WebMultiplexAdSpace adConfig={adConfig} title="Sponsored Recommendations" />
      </main>

      {/* Footer */}
      <footer className="px-6 pt-4 pb-safe pb-4 text-center text-xs text-[#8E877D] border-t border-white/10">
        Sunstone Progressive Web App · iOS, Android &amp; Open Web
      </footer>
    </div>
  );
};
