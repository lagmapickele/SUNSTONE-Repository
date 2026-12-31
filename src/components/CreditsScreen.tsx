import React, { useState } from 'react';
import {
  ArrowLeft,
  Award,
  BookOpen,
  FileText,
  Grid2X2,
  Mail,
  Presentation,
  ShieldCheck,
  SlidersHorizontal,
} from 'lucide-react';
import { AdConfig, AppWorkspace } from '../types/game';
import { SunstoneLogoMark } from './TileGlyph';
import { WebMultiplexAdSpace } from './WebAdSystem';

type CreditsTab = 'credits' | 'privacy' | 'terms';

interface CreditsScreenProps {
  adConfig: AdConfig;
  onNavigate: (workspace: AppWorkspace) => void;
}

export const CreditsScreen: React.FC<CreditsScreenProps> = ({ adConfig, onNavigate }) => {
  const [activeTab, setActiveTab] = useState<CreditsTab>('credits');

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

        <button
          type="button"
          onClick={() => onNavigate('LEVELS')}
          className="inline-flex items-center gap-2 px-3.5 py-2 min-h-[44px] text-sm font-semibold text-[#12161E] bg-amber-400 hover:bg-amber-300 rounded-xl transition-colors cursor-pointer whitespace-nowrap"
        >
          <Grid2X2 className="w-4 h-4" />
          <span>Levels</span>
        </button>
      </header>

      {/* Main Content */}
      <main className="flex-1 w-full max-w-3xl mx-auto px-5 py-10 space-y-8">
        {/* Title Lockup */}
        <section className="space-y-2">
          <p className="text-xs font-medium tracking-widest uppercase text-amber-400">
            About Sunstone
          </p>
          <h1 className="font-display text-3xl sm:text-4xl font-bold text-[#F7F3EA]">
            Credits, Privacy &amp; Terms
          </h1>
          <p className="text-sm sm:text-base text-[#C8C0B4] leading-relaxed">
            A calm ceramic cluster-matching puzzle designed for crisp touch play across 158+
            handcrafted and endless kiln chambers.
          </p>
        </section>

        {/* Clean Tab Bar */}
        <div className="flex items-center gap-6 border-b border-white/10 text-sm font-medium overflow-x-auto">
          <button
            type="button"
            onClick={() => setActiveTab('credits')}
            className={`inline-flex items-center gap-2 pb-3 min-h-[44px] border-b-2 transition-colors cursor-pointer whitespace-nowrap ${
              activeTab === 'credits'
                ? 'border-amber-400 text-amber-300'
                : 'border-transparent text-[#A8A095] hover:text-[#F7F3EA]'
            }`}
          >
            <Award className="w-4 h-4" />
            <span>Credits</span>
          </button>

          <button
            type="button"
            onClick={() => setActiveTab('privacy')}
            className={`inline-flex items-center gap-2 pb-3 min-h-[44px] border-b-2 transition-colors cursor-pointer whitespace-nowrap ${
              activeTab === 'privacy'
                ? 'border-amber-400 text-amber-300'
                : 'border-transparent text-[#A8A095] hover:text-[#F7F3EA]'
            }`}
          >
            <ShieldCheck className="w-4 h-4" />
            <span>Privacy Policy</span>
          </button>

          <button
            type="button"
            onClick={() => setActiveTab('terms')}
            className={`inline-flex items-center gap-2 pb-3 min-h-[44px] border-b-2 transition-colors cursor-pointer whitespace-nowrap ${
              activeTab === 'terms'
                ? 'border-amber-400 text-amber-300'
                : 'border-transparent text-[#A8A095] hover:text-[#F7F3EA]'
            }`}
          >
            <FileText className="w-4 h-4" />
            <span>Terms &amp; Contact</span>
          </button>
        </div>

        {/* Tab Body */}
        {activeTab === 'credits' && (
          <section className="space-y-4">
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div className="p-5 bg-[#141B24] border border-white/10 rounded-2xl space-y-1.5">
                <p className="text-xs text-amber-400 font-medium">Game &amp; Level Design</p>
                <h2 className="text-base font-semibold text-[#F7F3EA]">Sunstone Kiln Studio</h2>
                <p className="text-xs text-[#B5AEA2] leading-relaxed">
                  16+ chapters and 158+ paced ceramic puzzle chambers featuring Clay Crates,
                  Sun-Seals, Basalt Walls, Ember Kegs, Ash Blight, and endless generation.
                </p>
              </div>

              <div className="p-5 bg-[#141B24] border border-white/10 rounded-2xl space-y-1.5">
                <p className="text-xs text-amber-400 font-medium">Visual Direction</p>
                <h2 className="text-base font-semibold text-[#F7F3EA]">
                  Mediterranean Glaze Craft
                </h2>
                <p className="text-xs text-[#B5AEA2] leading-relaxed">
                  Custom Fired Slate &amp; Basalt tactile palette with distinct shape glyphs on
                  every ceramic tile for high readability and color-blind friendliness.
                </p>
              </div>

              <div className="p-5 bg-[#141B24] border border-white/10 rounded-2xl space-y-1.5">
                <p className="text-xs text-amber-400 font-medium">Procedural Sound Design</p>
                <h2 className="text-base font-semibold text-[#F7F3EA]">Web Audio Harmonics</h2>
                <p className="text-xs text-[#B5AEA2] leading-relaxed">
                  Real-time synthesized ceramic chimes, kiln forge chords, and gentle clay
                  cracks — zero heavy audio downloads.
                </p>
              </div>

              <div className="p-5 bg-[#141B24] border border-white/10 rounded-2xl space-y-1.5">
                <p className="text-xs text-amber-400 font-medium">Open Web Edition</p>
                <h2 className="text-base font-semibold text-[#F7F3EA]">
                  Version 2.0 · Offline PWA
                </h2>
                <p className="text-xs text-[#B5AEA2] leading-relaxed">
                  Built for instant browser play and home-screen installation across desktop,
                  Android, and iOS devices.
                </p>
              </div>
            </div>
          </section>
        )}

        {activeTab === 'privacy' && (
          <section className="p-6 bg-[#141B24] border border-white/10 rounded-2xl space-y-5 text-sm text-[#D6CFC2] leading-relaxed">
            <div className="space-y-1.5">
              <h2 className="text-base font-semibold text-[#F7F3EA]">1. Local Progress Storage</h2>
              <p>
                Sunstone stores your puzzle progress, unlocked levels, stars, coins, boosters,
                and sound preferences directly in your browser&apos;s local storage. We do not
                require account registration or collect personal names, passwords, or payment
                card numbers.
              </p>
            </div>

            <div className="space-y-1.5">
              <h2 className="text-base font-semibold text-[#F7F3EA]">
                2. Advertising &amp; Google AdSense Disclosure
              </h2>
              <p>
                To keep all 158+ &amp; endless levels free to play, Sunstone displays clearly labeled
                banner, interstitial, and optional rewarded web advertisements powered by Google
                AdSense and partner networks. Third-party vendors, including Google, may use cookies
                to serve ads based on your prior visits to this website or other websites.
              </p>
              <p>
                Google&apos;s use of advertising cookies enables it and its partners to serve
                relevant ads. You may opt out of personalized advertising at any time via Google
                Ads Settings or your browser cookie controls.
              </p>
            </div>

            <div className="space-y-1.5">
              <h2 className="text-base font-semibold text-[#F7F3EA]">3. Children&apos;s Privacy</h2>
              <p>
                Sunstone is designed for general casual audiences and does not knowingly collect
                personally identifiable information from children under 13.
              </p>
            </div>
          </section>
        )}

        {activeTab === 'terms' && (
          <section className="p-6 bg-[#141B24] border border-white/10 rounded-2xl space-y-5 text-sm text-[#D6CFC2] leading-relaxed">
            <div className="space-y-1.5">
              <h2 className="text-base font-semibold text-[#F7F3EA]">Open Access Terms of Use</h2>
              <p>
                Sunstone is provided free of charge for personal, non-commercial entertainment.
                All in-game Coins, Gems, Hearts, and Boosters are virtual items with no real-world
                monetary value and cannot be exchanged for cash.
              </p>
            </div>

            <div className="space-y-1.5">
              <h2 className="text-base font-semibold text-[#F7F3EA]">Saved Data Notice</h2>
              <p>
                Because progress is saved locally in your browser, clearing site data or switching
                browsers may reset your stars and inventory.
              </p>
            </div>

            <div className="pt-3 border-t border-white/10 flex flex-wrap items-center justify-between gap-3 text-xs text-[#A8A095]">
              <span className="inline-flex items-center gap-2 text-[#E5DEC9]">
                <Mail className="w-4 h-4 text-amber-400" />
                Publisher Support: support@sunstonepuzzle.app
              </span>
              <span className="inline-flex items-center gap-1.5">
                <BookOpen className="w-3.5 h-3.5 text-amber-400" />
                ads.txt &amp; AdSense Ready
              </span>
            </div>
          </section>
        )}

        {/* Quiet Creator & Publisher Tools Drawer (Optional Advanced Views) */}
        <section className="p-5 bg-[#121822] border border-white/10 rounded-2xl space-y-3">
          <div className="space-y-1">
            <h2 className="text-sm font-semibold text-[#F7F3EA]">
              Creator &amp; Publisher Studio Tools
            </h2>
            <p className="text-xs text-[#A8A095]">
              Optional tools for game designers and web publishers: inspect the pitch deck, tune
              all 108 level parameters, or configure Google AdSense slots.
            </p>
          </div>

          <div className="flex flex-wrap gap-3 pt-1">
            <button
              type="button"
              onClick={() => onNavigate('PRESENTATION')}
              className="min-h-[44px] inline-flex items-center gap-2 px-4 py-2.5 text-xs font-medium text-[#E5DEC9] hover:text-amber-300 bg-[#18202C] hover:bg-[#222D3D] border border-white/10 rounded-xl transition-colors cursor-pointer"
            >
              <Presentation className="w-4 h-4 text-amber-400" />
              <span>Game Design Deck</span>
            </button>

            <button
              type="button"
              onClick={() => onNavigate('BALANCING')}
              className="min-h-[44px] inline-flex items-center gap-2 px-4 py-2.5 text-xs font-medium text-[#E5DEC9] hover:text-amber-300 bg-[#18202C] hover:bg-[#222D3D] border border-white/10 rounded-xl transition-colors cursor-pointer"
            >
              <SlidersHorizontal className="w-4 h-4 text-amber-400" />
              <span>Level Balance &amp; AdSense Console</span>
            </button>
          </div>
        </section>

        <WebMultiplexAdSpace adConfig={adConfig} title="Sponsored Recommendations" />
      </main>

      {/* Footer */}
      <footer className="px-6 pt-4 pb-safe pb-4 text-center text-xs text-[#8E877D] border-t border-white/10">
        Sunstone · Ceramic Cluster Puzzle · Crafted for iOS, Android &amp; Web
      </footer>
    </div>
  );
};
