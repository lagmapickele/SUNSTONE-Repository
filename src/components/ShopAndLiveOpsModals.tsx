import React, { useState } from 'react';
import {
  Calendar,
  Check,
  Clock,
  Coins,
  Flame,
  Gem,
  Hammer,
  Heart,
  Palette,
  ShoppingBag,
  Shuffle,
  Sparkles,
  Trophy,
  Tv,
  X,
} from 'lucide-react';
import { LIVEOPS_MILESTONES, SHOP_OFFERS } from '../data/defaultConfig';
import {
  BOARD_THEMES,
  getHolidayCountdownLabel,
  getHolidayEventById,
  GREATER_AD_POWERUPS,
  HOLIDAY_EVENTS,
  TILE_SKINS,
  TROPHIES,
} from '../data/holidayEvents';
import {
  BoardThemeId,
  GreaterAdRewardOption,
  HolidayEventId,
  PlayerProfile,
  ShopOffer,
  TileSkinId,
  TrophyId,
} from '../types/game';
import { TrophyGlyph } from './TileGlyph';

const LIVEOPS_BANNER_SRC = '/src/assets/images/sunstone_liveops_banner_1797066100880.jpg';

type ShopTab = 'timed_event' | 'themes' | 'trophies' | 'boosters' | 'bundles';

interface ShopModalProps {
  profile: PlayerProfile;
  initialTab?: ShopTab;
  onBuyOffer: (offer: ShopOffer) => { ok: boolean; message: string };
  onEquipTheme: (themeId: BoardThemeId) => void;
  onEquipTileSkin: (skinId: TileSkinId) => void;
  onEquipTrophy: (trophyId: TrophyId | null) => void;
  onWatchGreaterPowerUpAd: (option: GreaterAdRewardOption) => void;
  onClose: () => void;
}

export const ShopModal: React.FC<ShopModalProps> = ({
  profile,
  initialTab = 'timed_event',
  onBuyOffer,
  onEquipTheme,
  onEquipTileSkin,
  onEquipTrophy,
  onWatchGreaterPowerUpAd,
  onClose,
}) => {
  const [feedback, setFeedback] = useState<string | null>(null);
  const [activeTab, setActiveTab] = useState<ShopTab>(initialTab);

  const activeHoliday = getHolidayEventById(profile.activeHolidayEventId);
  const countdown = getHolidayCountdownLabel(activeHoliday);

  const handleBuy = (offer: ShopOffer) => {
    const res = onBuyOffer(offer);
    setFeedback(res.message);
  };

  const timedOffers = SHOP_OFFERS.filter((o) => o.category === 'timed_event');
  const boosterOffers = SHOP_OFFERS.filter((o) => o.category === 'boosters');
  const bundleOffers = SHOP_OFFERS.filter(
    (o) => o.category === 'bundles' || o.category === 'currency'
  );

  const findOfferForTheme = (themeId: BoardThemeId) =>
    SHOP_OFFERS.find((o) => o.grants.themeId === themeId && o.category === 'themes') ??
    SHOP_OFFERS.find((o) => o.grants.themeId === themeId);

  const findOfferForSkin = (skinId: TileSkinId) =>
    SHOP_OFFERS.find((o) => o.grants.tileSkinId === skinId && o.category === 'themes') ??
    SHOP_OFFERS.find((o) => o.grants.tileSkinId === skinId);

  const findOfferForTrophy = (trophyId: TrophyId) =>
    SHOP_OFFERS.find((o) => o.grants.trophyId === trophyId && o.category === 'trophies') ??
    SHOP_OFFERS.find((o) => o.grants.trophyId === trophyId);

  return (
    <div
      className="fixed inset-0 z-50 flex items-end sm:items-center justify-center bg-black/80 sm:p-4"
      role="dialog"
      aria-modal="true"
      aria-label="Sunstone Workshop Shop"
    >
      <div className="w-full sm:max-w-3xl bg-[#141B24] border-t sm:border border-white/12 rounded-t-3xl sm:rounded-2xl overflow-hidden shadow-2xl max-h-[92dvh] flex flex-col pb-safe">
        {/* Mobile grab handle */}
        <div className="sm:hidden flex justify-center pt-2.5 pb-1">
          <span className="w-10 h-1 rounded-full bg-white/20" aria-hidden="true" />
        </div>

        {/* Header */}
        <div className="flex items-center justify-between px-5 sm:px-6 py-3.5 border-b border-white/10">
          <div className="min-w-0">
            <h2 className="font-display text-xl font-bold text-[#F7F3EA] truncate">
              Artisan Workshop Shop
            </h2>
            <p className="text-xs text-[#A8A095] mt-0.5 truncate">
              Skins · Themes · Trophies · Timed Holiday Goods · Greater Power-Ups
            </p>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="Close shop"
            className="min-h-[44px] min-w-[44px] flex items-center justify-center text-[#A8A095] hover:text-white rounded-xl hover:bg-white/5 cursor-pointer shrink-0"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Balance bar & Category Tabs */}
        <div className="px-5 sm:px-6 py-3 bg-[#10161E] border-b border-white/10 space-y-3">
          <div className="flex flex-wrap items-center justify-between gap-3 text-xs font-mono-num">
            <div className="flex items-center gap-4">
              <span className="inline-flex items-center gap-1.5 text-[#F3EFE6]">
                <Coins className="w-3.5 h-3.5 text-amber-400" />
                {profile.coins} Coins
              </span>
              <span className="inline-flex items-center gap-1.5 text-amber-300">
                <Gem className="w-3.5 h-3.5 text-amber-400" />
                {profile.gems} Gems
              </span>
              <span className="inline-flex items-center gap-1.5 text-[#F3EFE6]">
                <Heart className="w-3.5 h-3.5 text-rose-400" />
                {profile.hearts}/{profile.maxHearts}
              </span>
            </div>

            <span className="text-[11px] text-[#A8A095] font-sans">
              Active Theme: <strong className="text-[#F7F3EA]">{BOARD_THEMES[profile.equippedTheme].name}</strong>
            </span>
          </div>

          <div className="flex items-center gap-1.5 overflow-x-auto pb-0.5">
            {(
              [
                ['timed_event', 'Timed Event'],
                ['themes', 'Skins & Themes'],
                ['trophies', 'Trophies'],
                ['boosters', 'Power-Ups'],
                ['bundles', 'Bundles'],
              ] as [ShopTab, string][]
            ).map(([tabId, label]) => (
              <button
                key={tabId}
                type="button"
                onClick={() => setActiveTab(tabId)}
                className={`min-h-[40px] px-3.5 py-1.5 text-xs font-medium rounded-xl transition-colors cursor-pointer whitespace-nowrap shrink-0 ${
                  activeTab === tabId
                    ? 'bg-amber-400 text-[#11151D] font-semibold'
                    : 'bg-[#18202C] text-[#C8C0B4] hover:text-white border border-white/8'
                }`}
              >
                {label}
              </button>
            ))}
          </div>
        </div>

        {/* Body */}
        <div className="p-5 sm:p-6 overflow-y-auto space-y-5">
          {feedback && (
            <div className="px-4 py-2.5 text-xs text-amber-200 bg-amber-500/12 border border-amber-400/30 rounded-xl">
              {feedback}
            </div>
          )}

          {/* TAB 1: TIMED HOLIDAY EVENT GOODS */}
          {activeTab === 'timed_event' && (
            <div className="space-y-4">
              <div className="p-4 bg-[#18202C] border border-amber-400/30 rounded-2xl flex flex-col sm:flex-row sm:items-center justify-between gap-3">
                <div className="space-y-1">
                  <p className="text-xs font-medium text-amber-300 flex items-center gap-1.5">
                    <Clock className="w-3.5 h-3.5" />
                    <span>
                      {activeHoliday.name} · {countdown}
                    </span>
                  </p>
                  <p className="text-xs text-[#C8C0B4]">
                    Limited seasonal board skins, chalice trophies, and event power-up vaults.
                  </p>
                </div>
                <span className="text-xs font-mono-num text-amber-200 shrink-0">
                  {activeHoliday.dateWindowLabel}
                </span>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5">
                {timedOffers.map((offer) => {
                  const isActiveWindow = offer.holidayEventId === profile.activeHolidayEventId;
                  const alreadyOwnedTheme =
                    offer.grants.themeId && profile.ownedThemes.includes(offer.grants.themeId);
                  const alreadyOwnedSkin =
                    offer.grants.tileSkinId &&
                    profile.ownedTileSkins.includes(offer.grants.tileSkinId);
                  const alreadyOwnedTrophy =
                    offer.grants.trophyId &&
                    profile.ownedTrophies.includes(offer.grants.trophyId);
                  const fullyOwned =
                    Boolean(alreadyOwnedTheme || alreadyOwnedSkin || alreadyOwnedTrophy) &&
                    !offer.grants.crossBeam &&
                    !offer.grants.colorNova &&
                    !offer.grants.hammer;

                  return (
                    <div
                      key={offer.id}
                      className={`p-4 rounded-2xl border flex flex-col justify-between gap-4 ${
                        isActiveWindow
                          ? 'bg-[#1A2230] border-amber-400/35'
                          : 'bg-[#18202C] border-white/10'
                      }`}
                    >
                      <div className="space-y-1.5">
                        <div className="flex items-center justify-between gap-2 text-[11px]">
                          <span className="font-medium text-amber-400">
                            {offer.highlightTag ?? 'Timed Holiday Item'}
                          </span>
                          <span className="text-[#8E877D] font-mono-num">
                            {offer.timedEndsLabel}
                          </span>
                        </div>
                        <h3 className="text-sm font-semibold text-[#F7F3EA]">{offer.name}</h3>
                        <p className="text-xs text-[#A8A095] leading-relaxed">{offer.subtitle}</p>
                        <div className="flex flex-wrap items-center gap-x-3 gap-y-1 pt-1 text-xs font-mono-num text-[#E5DEC9]">
                          {offer.grants.themeId && (
                            <span>Theme: {BOARD_THEMES[offer.grants.themeId].name}</span>
                          )}
                          {offer.grants.tileSkinId && (
                            <span>Skin: {TILE_SKINS[offer.grants.tileSkinId].name}</span>
                          )}
                          {offer.grants.trophyId && (
                            <span>Trophy: {TROPHIES[offer.grants.trophyId].name}</span>
                          )}
                          {offer.grants.crossBeam && <span>+{offer.grants.crossBeam} Cross Beam</span>}
                          {offer.grants.colorNova && <span>+{offer.grants.colorNova} Color Nova</span>}
                          {offer.grants.hammer && <span>+{offer.grants.hammer} Hammer</span>}
                        </div>
                      </div>

                      <button
                        type="button"
                        disabled={fullyOwned}
                        onClick={() => handleBuy(offer)}
                        className="w-full min-h-[44px] inline-flex items-center justify-center gap-2 px-4 py-2 text-xs font-semibold rounded-xl transition-colors cursor-pointer bg-amber-400 hover:bg-amber-300 text-[#12161E] disabled:bg-[#222D3D] disabled:text-emerald-300 disabled:cursor-default"
                      >
                        {fullyOwned ? (
                          <>
                            <Check className="w-4 h-4" />
                            <span>Unlocked in Collection</span>
                          </>
                        ) : (
                          <>
                            <ShoppingBag className="w-3.5 h-3.5" />
                            <span>{offer.priceLabel}</span>
                          </>
                        )}
                      </button>
                    </div>
                  );
                })}
              </div>
            </div>
          )}

          {/* TAB 2: SKINS & BOARD THEMES */}
          {activeTab === 'themes' && (
            <div className="space-y-6">
              <div className="space-y-3">
                <div className="flex items-center justify-between">
                  <h3 className="text-sm font-semibold text-[#F7F3EA] flex items-center gap-2">
                    <Palette className="w-4 h-4 text-amber-400" />
                    <span>Board Arena Themes ({profile.ownedThemes.length}/5 Owned)</span>
                  </h3>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5">
                  {(Object.keys(BOARD_THEMES) as BoardThemeId[]).map((themeId) => {
                    const meta = BOARD_THEMES[themeId];
                    const owned = profile.ownedThemes.includes(themeId);
                    const equipped = profile.equippedTheme === themeId;
                    const offer = findOfferForTheme(themeId);

                    return (
                      <div
                        key={themeId}
                        className={`p-4 rounded-2xl border flex flex-col justify-between gap-3 ${
                          equipped
                            ? 'bg-[#1A2433] border-amber-400/60'
                            : 'bg-[#18202C] border-white/10'
                        }`}
                      >
                        <div className="space-y-2.5">
                          <div
                            className={`h-14 w-full rounded-xl bg-gradient-to-br ${meta.previewGradient} border border-white/15 flex items-center justify-between px-3.5`}
                          >
                            <span className="text-xs font-semibold text-[#F7F3EA]">
                              {meta.name}
                            </span>
                            <span
                              className="w-4 h-4 rounded-md border border-white/30"
                              style={{ backgroundColor: meta.borderHex }}
                            />
                          </div>
                          <p className="text-xs text-[#A8A095] leading-relaxed">{meta.subtitle}</p>
                        </div>

                        {owned ? (
                          <button
                            type="button"
                            onClick={() => {
                              onEquipTheme(themeId);
                              setFeedback(`Equipped ${meta.name} arena theme.`);
                            }}
                            className={`w-full min-h-[44px] inline-flex items-center justify-center gap-2 px-4 py-2 text-xs font-semibold rounded-xl cursor-pointer transition-colors ${
                              equipped
                                ? 'bg-emerald-500/20 border border-emerald-400/50 text-emerald-300'
                                : 'bg-[#222D3D] hover:bg-[#2B394D] text-[#F7F3EA]'
                            }`}
                          >
                            <Check className="w-3.5 h-3.5" />
                            <span>{equipped ? 'Equipped' : 'Equip Theme'}</span>
                          </button>
                        ) : offer ? (
                          <button
                            type="button"
                            onClick={() => handleBuy(offer)}
                            className="w-full min-h-[44px] inline-flex items-center justify-center gap-2 px-4 py-2 text-xs font-semibold rounded-xl bg-amber-400 hover:bg-amber-300 text-[#12161E] cursor-pointer"
                          >
                            <ShoppingBag className="w-3.5 h-3.5" />
                            <span>Unlock · {offer.priceLabel}</span>
                          </button>
                        ) : null}
                      </div>
                    );
                  })}
                </div>
              </div>

              <div className="space-y-3 pt-2 border-t border-white/10">
                <h3 className="text-sm font-semibold text-[#F7F3EA] flex items-center gap-2">
                  <Sparkles className="w-4 h-4 text-amber-400" />
                  <span>Ceramic Tile Skins ({profile.ownedTileSkins.length}/4 Owned)</span>
                </h3>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5">
                  {(Object.keys(TILE_SKINS) as TileSkinId[]).map((skinId) => {
                    const meta = TILE_SKINS[skinId];
                    const owned = profile.ownedTileSkins.includes(skinId);
                    const equipped = profile.equippedTileSkin === skinId;
                    const offer = findOfferForSkin(skinId);

                    return (
                      <div
                        key={skinId}
                        className={`p-4 rounded-2xl border flex flex-col justify-between gap-3 ${
                          equipped
                            ? 'bg-[#1A2433] border-amber-400/60'
                            : 'bg-[#18202C] border-white/10'
                        }`}
                      >
                        <div className="flex items-start gap-3">
                          <div
                            className={`w-11 h-11 rounded-xl bg-gradient-to-br ${meta.previewSwatch} ${meta.tileOverlayClass} shrink-0`}
                          />
                          <div>
                            <h4 className="text-sm font-semibold text-[#F7F3EA]">{meta.name}</h4>
                            <p className="text-xs text-[#A8A095] mt-0.5 leading-relaxed">
                              {meta.subtitle}
                            </p>
                          </div>
                        </div>

                        {owned ? (
                          <button
                            type="button"
                            onClick={() => {
                              onEquipTileSkin(skinId);
                              setFeedback(`Equipped ${meta.name} tile finish.`);
                            }}
                            className={`w-full min-h-[44px] inline-flex items-center justify-center gap-2 px-4 py-2 text-xs font-semibold rounded-xl cursor-pointer ${
                              equipped
                                ? 'bg-emerald-500/20 border border-emerald-400/50 text-emerald-300'
                                : 'bg-[#222D3D] hover:bg-[#2B394D] text-[#F7F3EA]'
                            }`}
                          >
                            <Check className="w-3.5 h-3.5" />
                            <span>{equipped ? 'Equipped' : 'Equip Tile Skin'}</span>
                          </button>
                        ) : offer ? (
                          <button
                            type="button"
                            onClick={() => handleBuy(offer)}
                            className="w-full min-h-[44px] inline-flex items-center justify-center gap-2 px-4 py-2 text-xs font-semibold rounded-xl bg-amber-400 hover:bg-amber-300 text-[#12161E] cursor-pointer"
                          >
                            <ShoppingBag className="w-3.5 h-3.5" />
                            <span>Unlock · {offer.priceLabel}</span>
                          </button>
                        ) : null}
                      </div>
                    );
                  })}
                </div>
              </div>
            </div>
          )}

          {/* TAB 3: COLLECTIBLE TROPHIES */}
          {activeTab === 'trophies' && (
            <div className="space-y-4">
              <p className="text-xs text-[#B5AEA2]">
                Collect seasonal and master kiln trophies. Showcase any owned trophy directly on your
                Home &amp; Level Select profile.
              </p>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5">
                {(Object.keys(TROPHIES) as TrophyId[]).map((trophyId) => {
                  const meta = TROPHIES[trophyId];
                  const owned = profile.ownedTrophies.includes(trophyId);
                  const equipped = profile.equippedTrophy === trophyId;
                  const offer = findOfferForTrophy(trophyId);

                  return (
                    <div
                      key={trophyId}
                      className={`p-4 rounded-2xl border flex flex-col justify-between gap-3.5 ${
                        equipped
                          ? 'bg-[#1A2433] border-amber-400/60'
                          : 'bg-[#18202C] border-white/10'
                      }`}
                    >
                      <div className="flex items-start gap-3.5">
                        <div className="w-12 h-12 rounded-xl bg-[#10161E] border border-white/10 flex items-center justify-center shrink-0">
                          <TrophyGlyph accentHex={meta.accentHex} className="w-8 h-8" />
                        </div>
                        <div>
                          <p className="text-[11px] font-medium text-amber-300">
                            {meta.rarity} Trophy
                          </p>
                          <h4 className="text-sm font-semibold text-[#F7F3EA]">{meta.name}</h4>
                          <p className="text-xs text-[#A8A095] mt-0.5 leading-relaxed">
                            {meta.subtitle}
                          </p>
                        </div>
                      </div>

                      {owned ? (
                        <button
                          type="button"
                          onClick={() => {
                            onEquipTrophy(equipped ? null : trophyId);
                            setFeedback(
                              equipped
                                ? `Removed ${meta.name} from showcase.`
                                : `Now showcasing ${meta.name}!`
                            );
                          }}
                          className={`w-full min-h-[44px] inline-flex items-center justify-center gap-2 px-4 py-2 text-xs font-semibold rounded-xl cursor-pointer ${
                            equipped
                              ? 'bg-emerald-500/20 border border-emerald-400/50 text-emerald-300'
                              : 'bg-[#222D3D] hover:bg-[#2B394D] text-[#F7F3EA]'
                          }`}
                        >
                          <Trophy className="w-3.5 h-3.5" />
                          <span>{equipped ? 'Showcased on Profile' : 'Showcase Trophy'}</span>
                        </button>
                      ) : offer ? (
                        <button
                          type="button"
                          onClick={() => handleBuy(offer)}
                          className="w-full min-h-[44px] inline-flex items-center justify-center gap-2 px-4 py-2 text-xs font-semibold rounded-xl bg-amber-400 hover:bg-amber-300 text-[#12161E] cursor-pointer"
                        >
                          <ShoppingBag className="w-3.5 h-3.5" />
                          <span>Collect · {offer.priceLabel}</span>
                        </button>
                      ) : null}
                    </div>
                  );
                })}
              </div>
            </div>
          )}

          {/* TAB 4: POWER-UPS & FREE AD VAULT */}
          {activeTab === 'boosters' && (
            <div className="space-y-5">
              {/* Watch Ad for Greater Power-Ups */}
              <div className="p-4 sm:p-5 bg-[#192230] border border-amber-400/35 rounded-2xl space-y-3">
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <div>
                    <h3 className="text-sm font-semibold text-amber-300 flex items-center gap-2">
                      <Tv className="w-4 h-4" />
                      <span>Watch Ad · Free Greater Power-Ups</span>
                    </h3>
                    <p className="text-xs text-[#C8C0B4] mt-0.5">
                      Choose a high-impact crate below and watch one short ad to stock up free.
                    </p>
                  </div>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-3 gap-2.5">
                  {GREATER_AD_POWERUPS.map((opt) => (
                    <button
                      key={opt.id}
                      type="button"
                      onClick={() => onWatchGreaterPowerUpAd(opt)}
                      className="p-3.5 rounded-xl bg-[#111722] hover:bg-[#1B2536] border border-amber-400/30 text-left flex flex-col justify-between gap-2.5 cursor-pointer transition-colors"
                    >
                      <div>
                        <p className="text-[11px] font-medium text-amber-300">{opt.badge}</p>
                        <p className="text-xs font-semibold text-[#F7F3EA] mt-0.5">{opt.title}</p>
                        <p className="text-[11px] text-[#A8A095] mt-1 leading-snug">
                          {opt.subtitle}
                        </p>
                      </div>
                      <span className="inline-flex items-center gap-1.5 text-xs font-semibold text-amber-300">
                        <Tv className="w-3.5 h-3.5" />
                        <span>Watch Ad Free</span>
                      </span>
                    </button>
                  ))}
                </div>
              </div>

              {/* Coin / Gem Power-Up Offers */}
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5">
                {boosterOffers.map((offer) => (
                  <div
                    key={offer.id}
                    className="p-4 bg-[#18202C] border border-white/10 rounded-2xl flex flex-col justify-between gap-4"
                  >
                    <div>
                      {offer.highlightTag && (
                        <p className="text-[11px] font-medium text-amber-400 mb-1">
                          {offer.highlightTag}
                        </p>
                      )}
                      <h3 className="text-sm font-semibold text-[#F7F3EA]">{offer.name}</h3>
                      <p className="text-xs text-[#A8A095] mt-1 leading-relaxed">
                        {offer.subtitle}
                      </p>
                      <div className="flex flex-wrap items-center gap-3 mt-3 text-xs font-mono-num text-[#E5DEC9]">
                        {offer.grants.hammer && <span>+{offer.grants.hammer} Hammer</span>}
                        {offer.grants.shuffle && <span>+{offer.grants.shuffle} Shuffle</span>}
                        {offer.grants.crossBeam && <span>+{offer.grants.crossBeam} Cross Beam</span>}
                        {offer.grants.colorNova && <span>+{offer.grants.colorNova} Color Nova</span>}
                        {offer.grants.hearts && <span>Full {offer.grants.hearts} Hearts</span>}
                      </div>
                    </div>

                    <button
                      type="button"
                      onClick={() => handleBuy(offer)}
                      className="w-full min-h-[44px] inline-flex items-center justify-center gap-2 px-4 py-2 text-xs font-semibold rounded-xl transition-colors cursor-pointer bg-amber-400 hover:bg-amber-300 text-[#12161E]"
                    >
                      <ShoppingBag className="w-3.5 h-3.5" />
                      <span>{offer.priceLabel}</span>
                    </button>
                  </div>
                ))}
              </div>
            </div>
          )}

          {/* TAB 5: VALUE BUNDLES & CURRENCY */}
          {activeTab === 'bundles' && (
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5">
              {bundleOffers.map((offer) => (
                <div
                  key={offer.id}
                  className="p-4 bg-[#18202C] border border-white/10 rounded-2xl flex flex-col justify-between gap-4"
                >
                  <div>
                    {offer.highlightTag && (
                      <p className="text-[11px] font-medium text-amber-400 mb-1">
                        {offer.highlightTag}
                      </p>
                    )}
                    <h3 className="text-sm font-semibold text-[#F7F3EA]">{offer.name}</h3>
                    <p className="text-xs text-[#A8A095] mt-1 leading-relaxed">{offer.subtitle}</p>
                    <div className="flex flex-wrap items-center gap-3 mt-3 text-xs font-mono-num text-[#E5DEC9]">
                      {offer.grants.coins && <span>+{offer.grants.coins} Coins</span>}
                      {offer.grants.gems && <span>+{offer.grants.gems} Gems</span>}
                      {offer.grants.hammer && <span>+{offer.grants.hammer} Hammer</span>}
                      {offer.grants.shuffle && <span>+{offer.grants.shuffle} Shuffle</span>}
                      {offer.grants.crossBeam && <span>+{offer.grants.crossBeam} Cross Beam</span>}
                      {offer.grants.colorNova && <span>+{offer.grants.colorNova} Color Nova</span>}
                      {offer.grants.themeId && (
                        <span>Theme: {BOARD_THEMES[offer.grants.themeId].name}</span>
                      )}
                    </div>
                  </div>

                  <button
                    type="button"
                    onClick={() => handleBuy(offer)}
                    className="w-full min-h-[44px] inline-flex items-center justify-center gap-2 px-4 py-2 text-xs font-semibold rounded-xl transition-colors cursor-pointer bg-amber-400 hover:bg-amber-300 text-[#12161E]"
                  >
                    <ShoppingBag className="w-3.5 h-3.5" />
                    <span>{offer.priceLabel}</span>
                  </button>
                </div>
              ))}
            </div>
          )}
        </div>
      </div>
    </div>
  );
};

interface LiveOpsModalProps {
  profile: PlayerProfile;
  onClaimMilestone: (milestoneId: string) => void;
  onClaimHolidayMilestone: (eventId: HolidayEventId, milestoneId: string) => void;
  onSelectHolidayEvent: (eventId: HolidayEventId) => void;
  onOpenShopTimed: () => void;
  onClose: () => void;
}

export const LiveOpsModal: React.FC<LiveOpsModalProps> = ({
  profile,
  onClaimMilestone,
  onClaimHolidayMilestone,
  onSelectHolidayEvent,
  onOpenShopTimed,
  onClose,
}) => {
  const [bannerFailed, setBannerFailed] = useState(false);
  const [viewMode, setViewMode] = useState<'holiday' | 'kiln_rush'>('holiday');

  const activeEvent = getHolidayEventById(profile.activeHolidayEventId);
  const currentTokens = profile.holidayTokens[activeEvent.id] ?? 0;
  const maxEventTokens = activeEvent.milestones[activeEvent.milestones.length - 1].tokensRequired;
  const eventPct = Math.min(100, Math.round((currentTokens / maxEventTokens) * 100));
  const countdownLabel = getHolidayCountdownLabel(activeEvent);

  const maxFlames = LIVEOPS_MILESTONES[LIVEOPS_MILESTONES.length - 1].flamesRequired;
  const progressPct = Math.min(100, Math.round((profile.liveOpsFlames / maxFlames) * 100));

  return (
    <div
      className="fixed inset-0 z-50 flex items-end sm:items-center justify-center bg-black/80 sm:p-4"
      role="dialog"
      aria-modal="true"
      aria-label="Seasonal Holiday Events"
    >
      <div className="w-full sm:max-w-2xl bg-[#141B24] border-t sm:border border-white/12 rounded-t-3xl sm:rounded-2xl overflow-hidden shadow-2xl max-h-[92dvh] flex flex-col pb-safe">
        {/* Generated Holiday / LiveOps Event Artwork */}
        <div className="relative h-48 w-full bg-[#0E131A] overflow-hidden shrink-0">
          {!bannerFailed ? (
            <img
              src={viewMode === 'holiday' ? activeEvent.bannerSrc : LIVEOPS_BANNER_SRC}
              alt={viewMode === 'holiday' ? activeEvent.name : 'Solstice Kiln Rush artwork'}
              referrerPolicy="no-referrer"
              onError={() => setBannerFailed(true)}
              className="w-full h-full object-cover"
            />
          ) : (
            <div className="w-full h-full bg-[radial-gradient(circle_at_50%_40%,#422c14_0%,#0d1219_75%)]" />
          )}
          <div className="absolute inset-0 bg-gradient-to-t from-[#141B24] via-[#141B24]/45 to-transparent" />
          <button
            type="button"
            onClick={onClose}
            aria-label="Close Events"
            className="absolute top-3 right-3 min-h-[44px] min-w-[44px] flex items-center justify-center bg-[#0D1219]/80 text-[#E5DEC9] hover:text-white rounded-xl cursor-pointer"
          >
            <X className="w-5 h-5" />
          </button>

          <div className="absolute bottom-3 left-5 right-5 flex flex-wrap items-end justify-between gap-3">
            <div>
              <p className="text-xs text-amber-300 font-medium">
                {viewMode === 'holiday'
                  ? `${activeEvent.seasonLabel} · ${countdownLabel}`
                  : 'Ongoing Kiln Milestone Track'}
              </p>
              <h2 className="font-display text-2xl font-bold text-[#F7F3EA]">
                {viewMode === 'holiday' ? activeEvent.name : 'Solstice Kiln Rush'}
              </h2>
            </div>

            <div className="text-right font-mono-num text-xs text-[#E5DEC9]">
              <span className="inline-flex items-center gap-1.5 text-amber-300 font-semibold text-sm">
                <Flame className="w-4 h-4" />
                {viewMode === 'holiday'
                  ? `${currentTokens} / ${maxEventTokens}`
                  : `${profile.liveOpsFlames} / ${maxFlames}`}
              </span>
            </div>
          </div>
        </div>

        {/* Mode Switcher */}
        <div className="px-5 sm:px-6 pt-3 pb-2 bg-[#10161E] border-b border-white/10 flex flex-wrap items-center justify-between gap-2">
          <div className="flex items-center gap-1.5">
            <button
              type="button"
              onClick={() => {
                setBannerFailed(false);
                setViewMode('holiday');
              }}
              className={`min-h-[38px] px-3.5 py-1.5 text-xs font-medium rounded-lg cursor-pointer transition-colors ${
                viewMode === 'holiday'
                  ? 'bg-amber-400 text-[#12161E] font-semibold'
                  : 'bg-[#18202C] text-[#C8C0B4] hover:text-white'
              }`}
            >
              Holiday Festivals
            </button>
            <button
              type="button"
              onClick={() => {
                setBannerFailed(false);
                setViewMode('kiln_rush');
              }}
              className={`min-h-[38px] px-3.5 py-1.5 text-xs font-medium rounded-lg cursor-pointer transition-colors ${
                viewMode === 'kiln_rush'
                  ? 'bg-amber-400 text-[#12161E] font-semibold'
                  : 'bg-[#18202C] text-[#C8C0B4] hover:text-white'
              }`}
            >
              Core Kiln Track
            </button>
          </div>

          <button
            type="button"
            onClick={onOpenShopTimed}
            className="min-h-[38px] inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-semibold text-amber-300 hover:text-amber-200 bg-[#18202C] border border-amber-400/30 rounded-lg cursor-pointer"
          >
            <ShoppingBag className="w-3.5 h-3.5" />
            <span>Timed Event Shop</span>
          </button>
        </div>

        {/* Body */}
        <div className="p-5 sm:p-6 overflow-y-auto space-y-5">
          {viewMode === 'holiday' ? (
            <>
              {/* Seasonal Calendar Selector */}
              <div className="flex items-center gap-1.5 overflow-x-auto pb-1">
                {HOLIDAY_EVENTS.map((ev) => {
                  const selected = ev.id === activeEvent.id;
                  return (
                    <button
                      key={ev.id}
                      type="button"
                      onClick={() => {
                        setBannerFailed(false);
                        onSelectHolidayEvent(ev.id);
                      }}
                      className={`min-h-[38px] inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-medium rounded-xl border transition-colors cursor-pointer whitespace-nowrap shrink-0 ${
                        selected
                          ? 'bg-amber-400/18 border-amber-400/65 text-amber-200 font-semibold'
                          : 'bg-[#18202C] border-white/10 text-[#A8A095] hover:text-white'
                      }`}
                    >
                      <Calendar className="w-3.5 h-3.5" />
                      <span>{ev.name}</span>
                    </button>
                  );
                })}
              </div>

              <div className="space-y-2">
                <p className="text-xs text-[#D6CFC2] leading-relaxed">{activeEvent.tagline}</p>
                <p className="text-xs font-medium text-amber-300">
                  Holiday Bonus: {activeEvent.bonusRule}
                </p>
              </div>

              <div>
                <div className="flex items-center justify-between text-xs text-[#C8C0B4] mb-2">
                  <span>
                    Earn {activeEvent.tokenName} on every puzzle clear &amp; special combo
                  </span>
                  <span className="font-mono-num text-amber-300">{eventPct}%</span>
                </div>
                <div className="h-2.5 w-full bg-[#0D1219] rounded-full overflow-hidden border border-white/10">
                  <div
                    className="h-full bg-gradient-to-r from-amber-500 to-amber-300 transition-all duration-300"
                    style={{ width: `${eventPct}%` }}
                  />
                </div>
              </div>

              <div className="space-y-2.5">
                {activeEvent.milestones.map((m) => {
                  const unlocked = currentTokens >= m.tokensRequired;
                  const claimed = profile.claimedHolidayMilestones.includes(m.id);

                  const rewardSummary =
                    m.rewardType === 'theme' && m.unlockId
                      ? `${BOARD_THEMES[m.unlockId as BoardThemeId]?.name ?? 'Board Theme'}`
                      : m.rewardType === 'tileSkin' && m.unlockId
                      ? `${TILE_SKINS[m.unlockId as TileSkinId]?.name ?? 'Tile Skin'}`
                      : m.rewardType === 'trophy' && m.unlockId
                      ? `${TROPHIES[m.unlockId as TrophyId]?.name ?? 'Trophy'} + ${m.amount} Color Novas`
                      : `+${m.amount} ${
                          m.rewardType === 'crossBeam'
                            ? 'Cross Beam'
                            : m.rewardType === 'colorNova'
                            ? 'Color Nova'
                            : m.rewardType
                        }`;

                  return (
                    <div
                      key={m.id}
                      className="flex items-center justify-between gap-4 px-4 py-3 bg-[#18202C] border border-white/10 rounded-xl"
                    >
                      <div>
                        <p className="text-sm font-medium text-[#F7F3EA]">{m.label}</p>
                        <p className="text-xs text-[#A8A095] font-mono-num mt-0.5">
                          {m.tokensRequired} {activeEvent.tokenName} · {rewardSummary}
                        </p>
                      </div>

                      {claimed ? (
                        <span className="inline-flex items-center gap-1 text-xs font-medium text-emerald-400 whitespace-nowrap">
                          <Check className="w-4 h-4" />
                          Claimed
                        </span>
                      ) : unlocked ? (
                        <button
                          type="button"
                          onClick={() => onClaimHolidayMilestone(activeEvent.id, m.id)}
                          className="min-h-[40px] px-4 py-2 text-xs font-semibold bg-amber-400 hover:bg-amber-300 text-[#12161E] rounded-xl cursor-pointer whitespace-nowrap"
                        >
                          Claim
                        </button>
                      ) : (
                        <span className="text-xs text-[#8A8378] font-mono-num whitespace-nowrap">
                          {m.tokensRequired - currentTokens} left
                        </span>
                      )}
                    </div>
                  );
                })}
              </div>
            </>
          ) : (
            <>
              <div>
                <div className="flex items-center justify-between text-xs text-[#C8C0B4] mb-2">
                  <span>Collect Kiln Flames by popping ceramic tiles and clearing stages</span>
                  <span className="font-mono-num text-amber-300">{progressPct}%</span>
                </div>
                <div className="h-2.5 w-full bg-[#0D1219] rounded-full overflow-hidden border border-white/10">
                  <div
                    className="h-full bg-gradient-to-r from-amber-500 to-amber-300 transition-all duration-300"
                    style={{ width: `${progressPct}%` }}
                  />
                </div>
              </div>

              <div className="space-y-2.5">
                {LIVEOPS_MILESTONES.map((m) => {
                  const unlocked = profile.liveOpsFlames >= m.flamesRequired;
                  const claimed = profile.claimedMilestones.includes(m.id);

                  return (
                    <div
                      key={m.id}
                      className="flex items-center justify-between gap-4 px-4 py-3 bg-[#18202C] border border-white/10 rounded-xl"
                    >
                      <div>
                        <p className="text-sm font-medium text-[#F7F3EA]">{m.label}</p>
                        <p className="text-xs text-[#A8A095] font-mono-num mt-0.5">
                          Requires: {m.flamesRequired} Flames · Reward: +{m.amount}{' '}
                          {m.rewardType === 'coins'
                            ? 'Coins'
                            : m.rewardType === 'gems'
                            ? 'Gems'
                            : m.rewardType === 'hammer'
                            ? 'Hammer'
                            : m.rewardType === 'crossBeam'
                            ? 'Cross Beam'
                            : m.rewardType === 'colorNova'
                            ? 'Color Nova'
                            : 'Shuffle'}
                        </p>
                      </div>

                      {claimed ? (
                        <span className="inline-flex items-center gap-1 text-xs font-medium text-emerald-400 whitespace-nowrap">
                          <Check className="w-4 h-4" />
                          Claimed
                        </span>
                      ) : unlocked ? (
                        <button
                          type="button"
                          onClick={() => onClaimMilestone(m.id)}
                          className="min-h-[40px] px-4 py-2 text-xs font-semibold bg-amber-400 hover:bg-amber-300 text-[#12161E] rounded-xl cursor-pointer whitespace-nowrap"
                        >
                          Claim Reward
                        </button>
                      ) : (
                        <span className="text-xs text-[#8A8378] font-mono-num whitespace-nowrap">
                          {m.flamesRequired - profile.liveOpsFlames} left
                        </span>
                      )}
                    </div>
                  );
                })}
              </div>
            </>
          )}

          <div className="pt-3 border-t border-white/10 flex flex-wrap items-center justify-between gap-3 text-xs text-[#A8A095]">
            <span className="inline-flex items-center gap-3 font-mono-num">
              <span className="inline-flex items-center gap-1">
                <Hammer className="w-3.5 h-3.5 text-amber-400" /> {profile.boosters.hammer}
              </span>
              <span className="inline-flex items-center gap-1">
                <Shuffle className="w-3.5 h-3.5 text-amber-400" /> {profile.boosters.shuffle}
              </span>
            </span>
            <button
              type="button"
              onClick={onClose}
              className="min-h-[40px] px-3 text-amber-300 hover:text-amber-200 font-medium cursor-pointer"
            >
              Back to Game
            </button>
          </div>
        </div>
      </div>
    </div>
  );
};
