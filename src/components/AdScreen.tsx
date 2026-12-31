import React, { useEffect, useState } from 'react';
import { CheckCircle2, ExternalLink, Gift, PlayCircle, Tv, X } from 'lucide-react';
import { AdConfig } from '../types/game';
import { ActiveAdRequest, isValidAdSenseClient, LiveAdSenseSlot } from './WebAdSystem';

const SPONSOR_CARDS = [
  {
    brand: 'Aether Cloud Play',
    headline: 'Instant browser games with zero downloads across desktop and mobile.',
    cta: 'Visit Sponsor',
    gradient: 'from-amber-500/20 via-[#18202C] to-[#111721]',
  },
  {
    brand: 'KilnCraft Partner Network',
    headline: 'Discover relaxing handcrafted puzzle worlds made for short daily breaks.',
    cta: 'Learn More',
    gradient: 'from-emerald-500/18 via-[#18202C] to-[#111721]',
  },
  {
    brand: 'NovaPlay Open Web',
    headline: 'Supporting free open-access web games for players everywhere.',
    cta: 'Explore Partner',
    gradient: 'from-sky-500/18 via-[#18202C] to-[#111721]',
  },
];

interface AdScreenProps {
  request: ActiveAdRequest;
  adConfig: AdConfig;
}

/**
 * Dedicated full-viewport Clear Ad Screen for Interstitial and Rewarded breaks.
 * Gives casual players transparent countdowns, clear reward previews, and clean exits.
 */
export const AdScreen: React.FC<AdScreenProps> = ({ request, adConfig }) => {
  const duration =
    request.format === 'rewarded'
      ? Math.max(3, adConfig.rewardedDurationSec)
      : Math.max(3, adConfig.interstitialSkipAfterSec + 2);

  const [elapsed, setElapsed] = useState(0);
  const [clickedSponsor, setClickedSponsor] = useState(false);
  const [showSponsorNotice, setShowSponsorNotice] = useState(false);

  const creative =
    request.placement === 'interstitial_transition'
      ? SPONSOR_CARDS[request.levelId % SPONSOR_CARDS.length]
      : {
          brand: adConfig.customSponsorName || SPONSOR_CARDS[0].brand,
          headline: adConfig.customSponsorTagline || SPONSOR_CARDS[0].headline,
          cta: 'Visit Partner Page',
          gradient: SPONSOR_CARDS[0].gradient,
        };

  useEffect(() => {
    setElapsed(0);
    setClickedSponsor(false);
    setShowSponsorNotice(false);
    const interval = window.setInterval(() => {
      setElapsed((prev) => {
        if (prev + 0.1 >= duration) {
          window.clearInterval(interval);
          return duration;
        }
        return Number((prev + 0.1).toFixed(1));
      });
    }, 100);
    return () => window.clearInterval(interval);
  }, [duration, request]);

  const remaining = Math.max(0, Math.ceil(duration - elapsed));
  const progressPct = Math.min(100, Math.round((elapsed / duration) * 100));
  const canSkipInterstitial =
    request.format === 'interstitial' && elapsed >= adConfig.interstitialSkipAfterSec;
  const rewardReady = elapsed >= duration;

  return (
    <div className="min-h-[100dvh] w-full bg-[#090D13] text-[#F3EFE6] flex flex-col justify-between">
      {/* Clear Ad Header */}
      <header className="w-full pt-safe px-5 sm:px-6 py-4 bg-[#10161F] border-b border-white/10 flex items-center justify-between gap-4">
        <div className="flex items-center gap-2.5 text-xs text-[#C8C0B4]">
          <Tv className="w-4 h-4 text-amber-400" />
          <span className="font-semibold text-[#F7F3EA]">
            {request.format === 'rewarded' ? 'Rewarded Ad' : 'Sponsored Break'}
          </span>
          <span aria-hidden="true">·</span>
          <span>Keeps Sunstone 100% Free</span>
        </div>

        {request.format === 'interstitial' ? (
          canSkipInterstitial ? (
            <button
              type="button"
              onClick={() => request.onComplete(clickedSponsor)}
              className="min-h-[38px] inline-flex items-center gap-1.5 px-4 py-1.5 text-xs font-semibold bg-white/12 hover:bg-white/20 text-white rounded-lg cursor-pointer"
            >
              <span>Skip Ad</span>
              <X className="w-4 h-4" />
            </button>
          ) : (
            <span className="text-xs font-mono-num text-[#A8A095]">
              Skip in {Math.max(1, Math.ceil(adConfig.interstitialSkipAfterSec - elapsed))}s
            </span>
          )
        ) : rewardReady ? (
          <span className="inline-flex items-center gap-1.5 text-xs font-semibold text-emerald-400">
            <CheckCircle2 className="w-4 h-4" />
            Reward Ready
          </span>
        ) : (
          <span className="text-xs font-mono-num text-amber-300 font-semibold">
            Reward in {remaining}s
          </span>
        )}
      </header>

      {/* Spacious Centered Sponsor Stage */}
      <main className="flex-1 flex items-center justify-center px-4 py-8">
        <div className="w-full max-w-2xl space-y-5">
          {/* Reward Preview Strip */}
          <div className="px-5 py-3.5 bg-[#141B24] border border-amber-400/30 rounded-xl flex items-center justify-between gap-4">
            <div className="flex items-center gap-3">
              <Gift className="w-5 h-5 text-amber-400 shrink-0" />
              <div>
                <p className="text-sm font-semibold text-[#F7F3EA]">{request.rewardTitle}</p>
                <p className="text-xs text-[#A8A095]">{request.rewardSubtitle}</p>
              </div>
            </div>
            <span className="font-mono-num text-xs font-semibold text-amber-300 shrink-0">
              {rewardReady ? 'UNLOCKED' : `${remaining}s`}
            </span>
          </div>

          {/* Main Ad Creative Card / Live Google AdSense Unit */}
          <div
            className={`p-6 sm:p-8 rounded-2xl border border-white/12 bg-gradient-to-br ${creative.gradient} shadow-2xl space-y-5`}
          >
            <div className="flex items-center justify-between text-xs">
              <span className="font-semibold text-amber-300">
                {isValidAdSenseClient(adConfig.adsenseClientId) &&
                adConfig.adsenseRectSlotId.trim()
                  ? 'Sponsored by Google AdSense'
                  : creative.brand}
              </span>
              <span className="font-mono-num text-[#8E877D]">Advertisement</span>
            </div>

            {isValidAdSenseClient(adConfig.adsenseClientId) &&
            adConfig.adsenseRectSlotId.trim() ? (
              <div className="rounded-xl bg-[#0D1219]/90 border border-white/10 p-3">
                <LiveAdSenseSlot
                  clientId={adConfig.adsenseClientId.trim()}
                  slotId={adConfig.adsenseRectSlotId.trim()}
                  format="auto"
                  minHeightPx={250}
                />
              </div>
            ) : (
              <>
                <h1 className="font-display text-2xl sm:text-3xl font-bold text-[#F7F3EA] leading-snug">
                  {creative.headline}
                </h1>

                <div className="flex flex-wrap items-center gap-3">
                  <button
                    type="button"
                    onClick={() => {
                      setClickedSponsor(true);
                      setShowSponsorNotice(true);
                    }}
                    className="min-h-[44px] inline-flex items-center gap-2 px-5 py-2.5 text-xs font-semibold bg-white/10 hover:bg-white/18 border border-white/15 text-[#F7F3EA] rounded-xl cursor-pointer"
                  >
                    <ExternalLink className="w-4 h-4 text-amber-300" />
                    <span>{clickedSponsor ? 'Sponsor Interest Recorded' : creative.cta}</span>
                  </button>
                  <span className="text-xs font-mono-num text-[#8E877D] truncate max-w-[260px]">
                    {adConfig.customSponsorUrl}
                  </span>
                </div>

                {showSponsorNotice && (
                  <p className="text-xs text-amber-200/90 bg-[#0B0F16]/80 border border-amber-400/25 rounded-lg px-4 py-2.5">
                    Sponsor click recorded safely inside the web app ({adConfig.customSponsorUrl}).
                  </p>
                )}
              </>
            )}

            {/* Playback Bar */}
            <div className="space-y-2 pt-2">
              <div className="h-2.5 w-full bg-[#090D13] rounded-full overflow-hidden border border-white/10">
                <div
                  className="h-full bg-gradient-to-r from-amber-500 to-amber-300 transition-all duration-100"
                  style={{ width: `${progressPct}%` }}
                />
              </div>
              <div className="flex justify-between text-xs font-mono-num text-[#A8A095]">
                <span>{progressPct}%</span>
                <span>{remaining > 0 ? `${remaining}s remaining` : 'Complete'}</span>
              </div>
            </div>
          </div>
        </div>
      </main>

      {/* Bottom Clear Continue / Exit Bar */}
      <footer className="w-full px-5 sm:px-6 py-4 pb-safe bg-[#10161F] border-t border-white/10">
        <div className="max-w-2xl mx-auto flex items-center justify-between gap-4">
          {request.format === 'rewarded' && !rewardReady && request.onDismiss ? (
            <button
              type="button"
              onClick={request.onDismiss}
              className="text-xs text-[#A8A095] hover:text-white cursor-pointer"
            >
              Leave early (no reward)
            </button>
          ) : (
            <span className="text-xs text-[#8E877D]">Thank you for supporting free play.</span>
          )}

          <button
            type="button"
            disabled={!rewardReady && !canSkipInterstitial}
            onClick={() => request.onComplete(clickedSponsor)}
            className="min-h-[46px] inline-flex items-center gap-2 px-6 py-2.5 text-sm font-semibold bg-amber-400 hover:bg-amber-300 text-[#12161E] rounded-xl disabled:opacity-40 disabled:cursor-not-allowed cursor-pointer"
          >
            <PlayCircle className="w-4 h-4" />
            <span>
              {request.format === 'rewarded'
                ? rewardReady
                  ? 'Claim Reward & Continue'
                  : `Watching (${remaining}s)...`
                : 'Continue to Game'}
            </span>
          </button>
        </div>
      </footer>
    </div>
  );
};
