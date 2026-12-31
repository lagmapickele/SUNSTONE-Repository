import React, { useEffect, useRef, useState } from 'react';
import { CheckCircle2, ExternalLink, PlayCircle, Tv, X } from 'lucide-react';
import { AdConfig, AdPlacementType } from '../types/game';

export interface ActiveAdRequest {
  placement: AdPlacementType;
  format: 'interstitial' | 'rewarded';
  rewardTitle: string;
  rewardSubtitle: string;
  levelId: number;
  onComplete: (clickedSponsor: boolean) => void;
  onDismiss?: () => void;
}

declare global {
  interface Window {
    adsbygoogle?: Record<string, unknown>[];
  }
}

const SPONSOR_CREATIVES = [
  {
    brand: 'Aether Cloud Studio',
    headline: 'Instant HTML5 casual games in any browser — zero heavy downloads',
    cta: 'Explore Partner',
    accent: 'from-amber-500/25 via-[#18202C] to-[#121822]',
  },
  {
    brand: 'KilnCraft Mobile Deals',
    headline: 'Weekly starter packs & seasonal festival rewards across 158+ stages',
    cta: 'View Web Offer',
    accent: 'from-emerald-500/20 via-[#18202C] to-[#121822]',
  },
  {
    brand: 'NovaPlay Open Web',
    headline: 'Open Web Casual Games Network — Supporting free cross-platform play',
    cta: 'Learn More',
    accent: 'from-sky-500/20 via-[#18202C] to-[#121822]',
  },
];

export function isValidAdSenseClient(id: string): boolean {
  return /^ca-pub-\d{10,20}$/.test(id.trim());
}

/**
 * Ensures the Google AdSense script is present once in document.head without duplicates.
 */
function ensureAdSenseScript(clientId: string): void {
  if (!isValidAdSenseClient(clientId) || typeof document === 'undefined') return;
  const existing = document.querySelector<HTMLScriptElement>(
    'script[src*="pagead2.googlesyndication.com/pagead/js/adsbygoogle.js"]'
  );
  if (existing) return;
  const script = document.createElement('script');
  script.async = true;
  script.crossOrigin = 'anonymous';
  script.dataset.sunstoneAdsense = clientId;
  script.src = `https://pagead2.googlesyndication.com/pagead/js/adsbygoogle.js?client=${encodeURIComponent(clientId)}`;
  document.head.appendChild(script);
}

export interface LiveAdSenseSlotProps {
  clientId: string;
  slotId: string;
  format?: 'auto' | 'autorelaxed' | 'horizontal' | 'rectangle';
  minHeightPx?: number;
  label?: string;
}

export const LiveAdSenseSlot: React.FC<LiveAdSenseSlotProps> = ({
  clientId,
  slotId,
  format = 'auto',
  minHeightPx,
  label,
}) => {
  const insRef = useRef<HTMLModElement | null>(null);

  useEffect(() => {
    ensureAdSenseScript(clientId);
    const el = insRef.current;
    if (!el) return;
    if (el.getAttribute('data-adsbygoogle-status')) return;
    try {
      window.adsbygoogle = window.adsbygoogle || [];
      window.adsbygoogle.push({});
    } catch {
      // Gracefully ignore AdSense push errors in sandboxed/adblocked environments
    }
  }, [clientId, slotId]);

  const resolvedMinHeight =
    minHeightPx ?? (format === 'horizontal' ? 72 : format === 'autorelaxed' ? 220 : 250);
  const isMultiplex = format === 'autorelaxed';

  return (
    <div
      role="region"
      aria-label={label || (isMultiplex ? 'Sponsored Recommendations Advertisement' : 'Advertisement')}
      className="relative w-full overflow-hidden rounded-xl bg-[#0D1219]/90 border border-white/10"
      style={{ minHeight: `${resolvedMinHeight}px` }}
    >
      {/* Subtle accessible slot frame visible while AdSense loads or when previewed locally */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-0 z-0 flex flex-col items-center justify-center gap-1 px-4 text-center"
      >
        <span className="text-[11px] font-medium uppercase tracking-widest text-[#9C9488]">
          {isMultiplex ? 'Google AdSense · Multiplex Recommendations' : 'Google AdSense · Display Ad'}
        </span>
        <span className="text-[11px] font-mono-num text-[#6F695F]">
          {clientId} · Slot {slotId}
        </span>
      </div>

      <ins
        ref={insRef}
        className="adsbygoogle relative z-10"
        style={{ display: 'block', minHeight: `${resolvedMinHeight}px` }}
        data-ad-client={clientId}
        data-ad-slot={slotId}
        data-ad-format={format}
        {...(!isMultiplex ? { 'data-full-width-responsive': 'true' } : {})}
      />
    </div>
  );
};

interface WebAdPlayerModalProps {
  request: ActiveAdRequest;
  adConfig: AdConfig;
}

export const WebAdPlayerModal: React.FC<WebAdPlayerModalProps> = ({ request, adConfig }) => {
  const duration =
    request.format === 'rewarded'
      ? Math.max(3, adConfig.rewardedDurationSec)
      : Math.max(3, adConfig.interstitialSkipAfterSec + 2);

  const [elapsed, setElapsed] = useState(0);
  const [clickedSponsor, setClickedSponsor] = useState(false);
  const [sponsorPreviewOpen, setSponsorPreviewOpen] = useState(false);

  const creative =
    request.placement === 'interstitial_transition'
      ? SPONSOR_CREATIVES[request.levelId % SPONSOR_CREATIVES.length]
      : {
          brand: adConfig.customSponsorName || SPONSOR_CREATIVES[0].brand,
          headline: adConfig.customSponsorTagline || SPONSOR_CREATIVES[0].headline,
          cta: 'Xem trang đối tác Web',
          accent: SPONSOR_CREATIVES[0].accent,
        };

  useEffect(() => {
    setElapsed(0);
    setClickedSponsor(false);
    setSponsorPreviewOpen(false);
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
    <div
      className="fixed inset-0 z-[70] flex items-center justify-center bg-black/85 p-4"
      role="dialog"
      aria-modal="true"
      aria-label="Web Advertisement Player"
    >
      <div className="w-full max-w-lg bg-[#121822] border border-white/15 rounded-2xl overflow-hidden shadow-2xl">
        <div className="px-5 py-3 bg-[#0C1017] border-b border-white/10 flex items-center justify-between gap-3 text-xs">
          <div className="flex items-center gap-2 text-[#C8C0B4]">
            <Tv className="w-4 h-4 text-amber-400" />
            <span>
              {request.format === 'rewarded' ? 'Web Rewarded Ad' : 'Web Interstitial Ad'} ·{' '}
              <span className="font-mono-num text-[#8E877D]">
                eCPM $
                {request.format === 'rewarded'
                  ? adConfig.ecpmRewardedUsd.toFixed(2)
                  : adConfig.ecpmInterstitialUsd.toFixed(2)}
              </span>
            </span>
          </div>

          {request.format === 'interstitial' ? (
            canSkipInterstitial ? (
              <button
                type="button"
                onClick={() => request.onComplete(clickedSponsor)}
                className="inline-flex items-center gap-1 px-3 py-1 text-xs font-semibold bg-white/12 hover:bg-white/20 text-white rounded-md cursor-pointer"
              >
                <span>Bỏ qua quảng cáo</span>
                <X className="w-3.5 h-3.5" />
              </button>
            ) : (
              <span className="font-mono-num text-[#A8A095]">
                Bỏ qua sau {Math.max(1, Math.ceil(adConfig.interstitialSkipAfterSec - elapsed))}s
              </span>
            )
          ) : rewardReady ? (
            <span className="inline-flex items-center gap-1 text-emerald-400 font-semibold">
              <CheckCircle2 className="w-3.5 h-3.5" />
              Đã đủ điều kiện nhận thưởng
            </span>
          ) : (
            <span className="font-mono-num text-amber-300">Nhận thưởng sau {remaining}s</span>
          )}
        </div>

        <div className={`p-7 bg-gradient-to-br ${creative.accent} space-y-5`}>
          <div className="flex items-center justify-between text-xs text-[#C8C0B4]">
            <span className="font-semibold text-amber-300">{creative.brand}</span>
            <span className="font-mono-num text-[#A8A095]">Sponsored · AdBreak</span>
          </div>

          <div className="space-y-2">
            <h3 className="font-display text-2xl font-bold text-[#F7F3EA] leading-snug">
              {creative.headline}
            </h3>
            <p className="text-xs text-[#C8C0B4] leading-relaxed">
              {request.rewardTitle} — {request.rewardSubtitle}
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-3 pt-1">
            <button
              type="button"
              onClick={() => {
                setClickedSponsor(true);
                setSponsorPreviewOpen((v) => !v);
              }}
              className="inline-flex items-center gap-1.5 px-4 py-2 text-xs font-semibold bg-white/10 hover:bg-white/18 border border-white/15 text-[#F7F3EA] rounded-lg cursor-pointer"
            >
              <ExternalLink className="w-3.5 h-3.5 text-amber-300" />
              <span>{clickedSponsor ? 'Đã ghi nhận click quảng cáo' : creative.cta}</span>
            </button>

            <span className="text-[11px] font-mono-num text-[#8E877D] truncate max-w-[220px]">
              {adConfig.customSponsorUrl}
            </span>
          </div>

          {sponsorPreviewOpen && (
            <div className="p-3 bg-[#0C1017]/90 border border-amber-400/25 rounded-lg text-xs text-[#D6CFC2]">
              Đích quảng cáo Web đã được kích hoạt (CTR +1):{' '}
              <span className="font-mono-num text-amber-300">{adConfig.customSponsorUrl}</span>. Bạn
              có thể nhập Google AdSense Publisher ID hoặc URL đối tác tại{' '}
              <strong>Balance &amp; Ads → Web Ads</strong>.
            </div>
          )}

          <div className="space-y-1.5 pt-2">
            <div className="h-2 w-full bg-[#0B0F16] rounded-full overflow-hidden border border-white/10">
              <div
                className="h-full bg-gradient-to-r from-amber-500 to-amber-300 transition-all duration-100"
                style={{ width: `${progressPct}%` }}
              />
            </div>
            <div className="flex justify-between text-[11px] font-mono-num text-[#A8A095]">
              <span>Playback {progressPct}%</span>
              <span>{remaining > 0 ? `${remaining}s còn lại` : 'Hoàn tất'}</span>
            </div>
          </div>
        </div>

        <div className="px-5 py-4 bg-[#0C1017] border-t border-white/10 flex items-center justify-between gap-3">
          {request.format === 'rewarded' && !rewardReady && request.onDismiss ? (
            <button
              type="button"
              onClick={request.onDismiss}
              className="text-xs text-[#8E877D] hover:text-white cursor-pointer"
            >
              Đóng sớm (không nhận thưởng)
            </button>
          ) : (
            <span className="text-xs text-[#8E877D]">
              Placement: <span className="font-mono-num">{request.placement}</span>
            </span>
          )}

          <button
            type="button"
            disabled={!rewardReady && !canSkipInterstitial}
            onClick={() => request.onComplete(clickedSponsor)}
            className="inline-flex items-center gap-2 px-5 py-2.5 text-xs font-semibold bg-amber-400 hover:bg-amber-300 text-[#12161E] rounded-lg disabled:opacity-40 disabled:cursor-not-allowed cursor-pointer"
          >
            <PlayCircle className="w-4 h-4" />
            <span>
              {request.format === 'rewarded'
                ? rewardReady
                  ? 'Nhận thưởng & Tiếp tục'
                  : `Đang phát (${remaining}s)...`
                : 'Tiếp tục chơi'}
            </span>
          </button>
        </div>
      </div>
    </div>
  );
};

interface WebBannerAdSlotProps {
  adConfig: AdConfig;
  levelId: number;
  onBannerClick: () => void;
  onTriggerBonusAd: () => void;
}

/**
 * Production-ready Leaderboard Web AdSpace (728x90 Desktop / 320x50 Mobile).
 * Automatically serves Google AdSense when Publisher & Slot IDs are configured,
 * and falls back cleanly to a rotating direct-sold/house sponsor unit.
 */
export const WebBannerAdSlot: React.FC<WebBannerAdSlotProps> = ({
  adConfig,
  levelId,
  onBannerClick,
  onTriggerBonusAd,
}) => {
  const [creativeIdx, setCreativeIdx] = useState(0);
  const [clickedToast, setClickedToast] = useState(false);

  useEffect(() => {
    const timer = window.setInterval(() => {
      setCreativeIdx((i) => (i + 1) % SPONSOR_CREATIVES.length);
    }, 18000);
    return () => window.clearInterval(timer);
  }, []);

  if (!adConfig.enabled || !adConfig.bannerEnabled) return null;

  const hasLiveAdSense =
    isValidAdSenseClient(adConfig.adsenseClientId) && adConfig.adsenseBannerSlotId.trim().length > 0;

  if (hasLiveAdSense) {
    return (
      <div className="w-full bg-[#10161F] border-t border-white/10 px-4 py-2.5">
        <div className="max-w-[760px] mx-auto">
          <p className="text-[10px] tracking-wide uppercase text-[#8E877D] mb-1">
            Advertisement
          </p>
          <LiveAdSenseSlot
            clientId={adConfig.adsenseClientId.trim()}
            slotId={adConfig.adsenseBannerSlotId.trim()}
            format="auto"
            minHeightPx={64}
          />
        </div>
      </div>
    );
  }

  const item =
    creativeIdx === 0 && adConfig.customSponsorName
      ? {
          brand: adConfig.customSponsorName,
          headline: adConfig.customSponsorTagline,
        }
      : SPONSOR_CREATIVES[creativeIdx];

  const handleClickBanner = () => {
    onBannerClick();
    setClickedToast(true);
    setTimeout(() => setClickedToast(false), 2600);
  };

  return (
    <div className="w-full bg-[#10161F] border-t border-white/10 px-4 py-2.5 pb-safe">
      <div className="max-w-[1380px] mx-auto flex flex-wrap items-center justify-between gap-3 text-xs">
        <div className="flex items-center gap-3 min-w-0">
          <span className="font-mono-num text-[11px] text-[#8E877D] shrink-0">ADSPACE · 728×90</span>
          <span className="font-semibold text-amber-300 shrink-0">{item.brand}</span>
          <span className="text-[#C8C0B4] truncate hidden sm:inline">
            {clickedToast
              ? `Ad impression & click logged on Level ${levelId}!`
              : item.headline}
          </span>
        </div>

        <div className="flex items-center gap-2 shrink-0">
          <button
            type="button"
            onClick={handleClickBanner}
            className="min-h-[38px] px-3 py-1.5 text-xs font-medium bg-[#18202C] hover:bg-[#222D3D] border border-white/12 text-[#E5DEC9] rounded-lg cursor-pointer whitespace-nowrap"
          >
            Visit Sponsor
          </button>
          <button
            type="button"
            onClick={onTriggerBonusAd}
            className="min-h-[38px] inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-semibold bg-amber-400 hover:bg-amber-300 text-[#12161E] rounded-lg cursor-pointer whitespace-nowrap"
          >
            <Tv className="w-3.5 h-3.5" />
            <span>Watch Ad · Power-Ups</span>
          </button>
        </div>
      </div>
    </div>
  );
};

interface WebRectangleAdSpaceProps {
  adConfig: AdConfig;
  levelId: number;
  onClickSlot: () => void;
  onConfigureAds: () => void;
}

/**
 * Standard IAB 300x250 Medium Rectangle Sidebar AdSpace for desktop web monetization.
 * Sits cleanly in the perimeter column outside the active puzzle playfield.
 */
export const WebRectangleAdSpace: React.FC<WebRectangleAdSpaceProps> = ({
  adConfig,
  levelId,
  onClickSlot,
  onConfigureAds,
}) => {
  const [clicked, setClicked] = useState(false);

  if (!adConfig.enabled || !adConfig.rectangleAdEnabled) return null;

  const hasLiveAdSense =
    isValidAdSenseClient(adConfig.adsenseClientId) && adConfig.adsenseRectSlotId.trim().length > 0;

  return (
    <div className="p-4 bg-[#121822] border border-white/10 rounded-2xl space-y-2.5">
      <div className="flex items-center justify-between text-[11px] text-[#8E877D]">
        <span className="uppercase tracking-wide">Advertisement</span>
        <button
          type="button"
          onClick={onConfigureAds}
          className="text-amber-300/80 hover:text-amber-200 cursor-pointer"
        >
          Ad Info
        </button>
      </div>

      {hasLiveAdSense ? (
        <LiveAdSenseSlot
          clientId={adConfig.adsenseClientId.trim()}
          slotId={adConfig.adsenseRectSlotId.trim()}
          format="auto"
          minHeightPx={250}
        />
      ) : (
        <div className="p-4 rounded-lg bg-gradient-to-br from-amber-500/12 via-[#18202C] to-[#0F141C] border border-white/8 space-y-3">
          <p className="text-xs font-semibold text-amber-300">{adConfig.customSponsorName}</p>
          <p className="text-xs text-[#D6CFC2] leading-relaxed">
            {adConfig.customSponsorTagline}
          </p>
          <p className="text-[11px] font-mono-num text-[#8E877D] truncate">
            {adConfig.customSponsorUrl}
          </p>
          <button
            type="button"
            onClick={() => {
              setClicked(true);
              onClickSlot();
              setTimeout(() => setClicked(false), 2400);
            }}
            className="w-full min-h-[42px] inline-flex items-center justify-center gap-1.5 px-3 py-2 text-xs font-semibold bg-[#222D3D] hover:bg-[#2B394D] text-[#F7F3EA] rounded-xl cursor-pointer"
          >
            <ExternalLink className="w-3.5 h-3.5 text-amber-300" />
            <span>{clicked ? `Sponsor Click Logged (Lv.${levelId})` : 'Explore Sponsor'}</span>
          </button>
        </div>
      )}
    </div>
  );
};

interface WebMultiplexAdSpaceProps {
  adConfig: AdConfig;
  title?: string;
}

/**
 * Google AdSense Multiplex (autorelaxed) grid unit for below-content discovery spaces.
 */
export const WebMultiplexAdSpace: React.FC<WebMultiplexAdSpaceProps> = ({
  adConfig,
  title = 'Sponsored Content',
}) => {
  if (!adConfig.enabled) return null;

  const clientId = adConfig.adsenseClientId.trim();
  const slotId = adConfig.adsenseMultiplexSlotId.trim();
  if (!isValidAdSenseClient(clientId) || !slotId) return null;

  return (
    <section
      aria-label="Sponsored Content Advertisement"
      className="w-full p-4 bg-[#121822] border border-white/10 rounded-2xl space-y-2.5"
    >
      <div className="flex items-center justify-between text-[11px] text-[#8E877D]">
        <span className="uppercase tracking-wide">{title}</span>
        <span>Advertisement</span>
      </div>
      <LiveAdSenseSlot
        clientId={clientId}
        slotId={slotId}
        format="autorelaxed"
        minHeightPx={220}
        label="Multiplex Advertisement"
      />
    </section>
  );
};
