import {
  BoardThemeId,
  BoardThemeMeta,
  GreaterAdRewardOption,
  HolidayEventConfig,
  HolidayEventId,
  TileSkinId,
  TileSkinMeta,
  TrophyId,
  TrophyMeta,
} from '../types/game';

export const BOARD_THEMES: Record<BoardThemeId, BoardThemeMeta> = {
  basalt_hearth: {
    id: 'basalt_hearth',
    name: 'Basalt Hearth',
    subtitle: 'Classic carved volcanic stone with warm kiln amber trim.',
    frameClass: 'border-amber-400/35 shadow-[0_20px_50px_rgba(245,158,11,0.16)]',
    scrimClass: 'bg-[#16100B]/48',
    pageBgClass: 'bg-[radial-gradient(ellipse_at_top,#261A10_0%,#0D1219_65%)]',
    boardTintClass: 'bg-gradient-to-br from-amber-900/20 via-transparent to-stone-950/35',
    pageAccentClass: 'text-amber-400',
    previewGradient: 'from-[#2A1D12] via-[#171310] to-[#0D1219]',
    borderHex: '#F59E0B',
    defaultMusicTrack: 'aegean_hearth',
  },
  frostfire_velvet: {
    id: 'frostfire_velvet',
    name: 'Frostfire Velvet',
    subtitle: 'Winter Solstice edition: frosted indigo slate with warm hearth-gold rim.',
    frameClass: 'border-sky-300/55 shadow-[0_20px_50px_rgba(56,189,248,0.22)]',
    scrimClass: 'bg-[#09182D]/52',
    pageBgClass: 'bg-[radial-gradient(ellipse_at_top,#122947_0%,#09111C_68%)]',
    boardTintClass: 'bg-gradient-to-br from-sky-500/18 via-indigo-950/20 to-slate-950/35',
    pageAccentClass: 'text-sky-300',
    previewGradient: 'from-[#162C46] via-[#0F1F33] to-[#09121E]',
    borderHex: '#7DD3FC',
    defaultMusicTrack: 'frostfire_nocturne',
  },
  celadon_palace: {
    id: 'celadon_palace',
    name: 'Celadon Palace',
    subtitle: 'Imperial jade lacquer surface inspired by Lunar Lantern porcelain.',
    frameClass: 'border-emerald-400/55 shadow-[0_20px_50px_rgba(16,185,129,0.22)]',
    scrimClass: 'bg-[#071D18]/50',
    pageBgClass: 'bg-[radial-gradient(ellipse_at_top,#0F3229_0%,#081312_68%)]',
    boardTintClass: 'bg-gradient-to-br from-emerald-500/18 via-teal-950/20 to-slate-950/35',
    pageAccentClass: 'text-emerald-300',
    previewGradient: 'from-[#11352C] via-[#0C251F] to-[#071512]',
    borderHex: '#34D399',
    defaultMusicTrack: 'celadon_rain',
  },
  obsidian_gold: {
    id: 'obsidian_gold',
    name: 'Obsidian 24K Gold',
    subtitle: 'Mirror-dark kiln obsidian framed by gilded ceremonial filigree.',
    frameClass: 'border-amber-300/75 shadow-[0_20px_50px_rgba(245,158,11,0.26)]',
    scrimClass: 'bg-[#0B0907]/62',
    pageBgClass: 'bg-[radial-gradient(ellipse_at_top,#2D220D_0%,#0A090B_66%)]',
    boardTintClass: 'bg-gradient-to-br from-amber-400/14 via-stone-950/35 to-black/45',
    pageAccentClass: 'text-amber-300',
    previewGradient: 'from-[#2A2012] via-[#15120D] to-[#09090D]',
    borderHex: '#FCD34D',
    defaultMusicTrack: 'aegean_hearth',
  },
  sakura_terrace: {
    id: 'sakura_terrace',
    name: 'Sakura Terrace',
    subtitle: 'Rosewood & pale blossom quartz inspired by Spring Kiln festivals.',
    frameClass: 'border-rose-300/55 shadow-[0_20px_50px_rgba(244,114,182,0.22)]',
    scrimClass: 'bg-[#25101D]/48',
    pageBgClass: 'bg-[radial-gradient(ellipse_at_top,#3A182B_0%,#120C14_68%)]',
    boardTintClass: 'bg-gradient-to-br from-rose-400/18 via-fuchsia-950/20 to-stone-950/35',
    pageAccentClass: 'text-rose-300',
    previewGradient: 'from-[#3B1C2E] via-[#241320] to-[#130C12]',
    borderHex: '#FDA4AF',
    defaultMusicTrack: 'sakura_twilight',
  },
};

export const TILE_SKINS: Record<TileSkinId, TileSkinMeta> = {
  classic_glaze: {
    id: 'classic_glaze',
    name: 'Classic Kiln Glaze',
    subtitle: 'Hand-fired gloss ceramic with clean top specular highlight.',
    tileOverlayClass: '',
    glossClass: 'bg-white/20',
    ringAccent: 'ring-white/80',
    previewSwatch: 'from-amber-400 to-amber-700',
  },
  frosted_crystal: {
    id: 'frosted_crystal',
    name: 'Frosted Winter Crystal',
    subtitle: 'Ice-etched crystal rim and crisp frost sheen for Winter Solstice.',
    tileOverlayClass: 'ring-1 ring-inset ring-sky-100/45 backdrop-brightness-105',
    glossClass: 'bg-sky-100/35',
    ringAccent: 'ring-sky-200',
    previewSwatch: 'from-sky-300 to-indigo-600',
  },
  gilded_porcelain: {
    id: 'gilded_porcelain',
    name: 'Gilded Porcelain',
    subtitle: 'Fine gold-leaf inset framing every glaze symbol.',
    tileOverlayClass: 'ring-1 ring-inset ring-amber-200/70',
    glossClass: 'bg-amber-200/35',
    ringAccent: 'ring-amber-300',
    previewSwatch: 'from-amber-200 to-yellow-700',
  },
  solar_iridescent: {
    id: 'solar_iridescent',
    name: 'Solar Iridescent',
    subtitle: 'Prismatic pearl kiln sheen that glints on every tile drop.',
    tileOverlayClass: 'ring-1 ring-inset ring-rose-200/55 saturate-115',
    glossClass: 'bg-white/35',
    ringAccent: 'ring-amber-200',
    previewSwatch: 'from-rose-400 via-amber-300 to-emerald-400',
  },
};

export const TROPHIES: Record<TrophyId, TrophyMeta> = {
  winter_hearth_chalice: {
    id: 'winter_hearth_chalice',
    name: 'Winter Hearth Chalice',
    subtitle: 'Forged during the Frostfire Winter Solstice festival.',
    rarity: 'Seasonal',
    accentHex: '#7DD3FC',
  },
  lantern_jade_urn: {
    id: 'lantern_jade_urn',
    name: 'Lunar Jade Urn',
    subtitle: 'Ceremonial vessel awarded to Lunar Lantern festival masters.',
    rarity: 'Seasonal',
    accentHex: '#34D399',
  },
  sakura_crown_vase: {
    id: 'sakura_crown_vase',
    name: 'Sakura Crown Vase',
    subtitle: 'Blossom-glazed heirloom crafted during Spring Terrace week.',
    rarity: 'Seasonal',
    accentHex: '#FDA4AF',
  },
  ember_keg_cup: {
    id: 'ember_keg_cup',
    name: 'Ember Blaster Cup',
    subtitle: 'Honors daring players who disarm Ember Kegs cleanly for 3×3 chain blasts.',
    rarity: 'Master',
    accentHex: '#F97316',
  },
  grand_kiln_trophy: {
    id: 'grand_kiln_trophy',
    name: 'Grand Sunstone Crest',
    subtitle: 'Prestigious obsidian-and-gold crest displayed beside your player profile.',
    rarity: 'Grand',
    accentHex: '#FBBF24',
  },
};

export const HOLIDAY_EVENTS: HolidayEventConfig[] = [
  {
    id: 'winter_frostfire',
    seasonLabel: 'Winter Holiday Event',
    name: 'Frostfire Solstice',
    tagline: 'Snowfall settles on the kiln courtyard — ignite Frostfire Embers for exclusive winter skins & greater power-ups.',
    tokenName: 'Frostfire Embers',
    bonusRule: '+50% Holiday Embers when disarming Ember Kegs & clearing Ash Veils',
    bannerSrc: '/src/assets/images/holiday_winter_kiln_1798030277014.jpg',
    accentHex: '#7DD3FC',
    dateWindowLabel: 'Dec 15 – Jan 15',
    endMonthDay: [1, 15],
    featuredThemeId: 'frostfire_velvet',
    featuredTrophyId: 'winter_hearth_chalice',
    milestones: [
      { id: 'wf_1', tokensRequired: 50, label: 'Tier 1 · Hearth Warmth', rewardType: 'coins', amount: 220 },
      { id: 'wf_2', tokensRequired: 130, label: 'Tier 2 · Solstice Cross Beam Pack', rewardType: 'crossBeam', amount: 2 },
      { id: 'wf_3', tokensRequired: 240, label: 'Tier 3 · Frosted Crystal Tile Skin', rewardType: 'tileSkin', amount: 1, unlockId: 'frosted_crystal' },
      { id: 'wf_4', tokensRequired: 380, label: 'Tier 4 · Winter Hearth Chalice & 2 Color Novas', rewardType: 'trophy', amount: 2, unlockId: 'winter_hearth_chalice' },
    ],
  },
  {
    id: 'lunar_lantern',
    seasonLabel: 'Lunar New Year Event',
    name: 'Lantern & Jade Kiln',
    tagline: 'Hang crimson and jade silk lanterns over the studio to unlock gilded porcelain and board-clearing power-ups.',
    tokenName: 'Lantern Sparks',
    bonusRule: 'Forging 7+ tile combos & Sunstone Prisms grants +4 bonus Lantern Sparks',
    bannerSrc: '/src/assets/images/holiday_lunar_lantern_1798030277929.jpg',
    accentHex: '#34D399',
    dateWindowLabel: 'Jan 16 – Mar 10',
    endMonthDay: [3, 10],
    featuredThemeId: 'celadon_palace',
    featuredTrophyId: 'lantern_jade_urn',
    milestones: [
      { id: 'll_1', tokensRequired: 50, label: 'Tier 1 · Crimson Envelope', rewardType: 'coins', amount: 250 },
      { id: 'll_2', tokensRequired: 130, label: 'Tier 2 · Imperial Color Nova', rewardType: 'colorNova', amount: 2 },
      { id: 'll_3', tokensRequired: 240, label: 'Tier 3 · Gilded Porcelain Tile Skin', rewardType: 'tileSkin', amount: 1, unlockId: 'gilded_porcelain' },
      { id: 'll_4', tokensRequired: 380, label: 'Tier 4 · Lunar Jade Urn Trophy', rewardType: 'trophy', amount: 2, unlockId: 'lantern_jade_urn' },
    ],
  },
  {
    id: 'spring_blossom',
    seasonLabel: 'Spring Festival Event',
    name: 'Sakura Terrace Bloom',
    tagline: 'Cherry blossoms drift across the Aegean terrace — earn Petal Shards to unlock Sakura Terrace cosmetics.',
    tokenName: 'Petal Shards',
    bonusRule: 'Every 3-Star clear awards +15 bonus Petal Shards',
    bannerSrc: '/src/assets/images/holiday_spring_blossom_1798030275832.jpg',
    accentHex: '#FDA4AF',
    dateWindowLabel: 'Mar 11 – May 31',
    endMonthDay: [5, 31],
    featuredThemeId: 'sakura_terrace',
    featuredTrophyId: 'sakura_crown_vase',
    milestones: [
      { id: 'sb_1', tokensRequired: 50, label: 'Tier 1 · Morning Dew Coins', rewardType: 'coins', amount: 220 },
      { id: 'sb_2', tokensRequired: 130, label: 'Tier 2 · Blossom Hammer & Beam', rewardType: 'hammer', amount: 3 },
      { id: 'sb_3', tokensRequired: 240, label: 'Tier 3 · Sakura Terrace Board Theme', rewardType: 'theme', amount: 1, unlockId: 'sakura_terrace' },
      { id: 'sb_4', tokensRequired: 380, label: 'Tier 4 · Sakura Crown Vase Trophy', rewardType: 'trophy', amount: 2, unlockId: 'sakura_crown_vase' },
    ],
  },
  {
    id: 'midsummer_solar',
    seasonLabel: 'Summer Solstice Event',
    name: 'Midsummer Sunstone',
    tagline: 'Peak solar heat doubles kiln resonance across 8×8 arenas with glowing iridescent rewards.',
    tokenName: 'Solar Flares',
    bonusRule: '+50% Solar Flares on Win Streaks of 2 or more',
    bannerSrc: '/src/assets/images/sunstone_liveops_banner_1797066100880.jpg',
    accentHex: '#FBBF24',
    dateWindowLabel: 'Jun 1 – Aug 31',
    endMonthDay: [8, 31],
    featuredThemeId: 'obsidian_gold',
    featuredTrophyId: 'grand_kiln_trophy',
    milestones: [
      { id: 'ms_1', tokensRequired: 50, label: 'Tier 1 · Sunbeam Pouch', rewardType: 'gems', amount: 18 },
      { id: 'ms_2', tokensRequired: 130, label: 'Tier 2 · Solar Cross Beam Surge', rewardType: 'crossBeam', amount: 3 },
      { id: 'ms_3', tokensRequired: 240, label: 'Tier 3 · Solar Iridescent Tile Skin', rewardType: 'tileSkin', amount: 1, unlockId: 'solar_iridescent' },
      { id: 'ms_4', tokensRequired: 380, label: 'Tier 4 · Grand Sunstone Crest', rewardType: 'trophy', amount: 2, unlockId: 'grand_kiln_trophy' },
    ],
  },
  {
    id: 'autumn_harvest',
    seasonLabel: 'Autumn Equinox Event',
    name: 'Amber Moon Harvest',
    tagline: 'Crisp twilight harvests bring celebratory Ember Keg challenges and rich golden kiln vaults.',
    tokenName: 'Harvest Embers',
    bonusRule: 'Clearing Clay Crates & Sun-Seals earns double Harvest Embers',
    bannerSrc: '/src/assets/images/holiday_winter_kiln_1798030277014.jpg',
    accentHex: '#F97316',
    dateWindowLabel: 'Sep 1 – Dec 14',
    endMonthDay: [12, 14],
    featuredThemeId: 'obsidian_gold',
    featuredTrophyId: 'ember_keg_cup',
    milestones: [
      { id: 'ah_1', tokensRequired: 50, label: 'Tier 1 · Harvest Treasury', rewardType: 'coins', amount: 260 },
      { id: 'ah_2', tokensRequired: 130, label: 'Tier 2 · Amber Color Nova Duo', rewardType: 'colorNova', amount: 2 },
      { id: 'ah_3', tokensRequired: 240, label: 'Tier 3 · Obsidian 24K Board Theme', rewardType: 'theme', amount: 1, unlockId: 'obsidian_gold' },
      { id: 'ah_4', tokensRequired: 380, label: 'Tier 4 · Ember Blaster Cup Trophy', rewardType: 'trophy', amount: 2, unlockId: 'ember_keg_cup' },
    ],
  },
];

export function detectCurrentHolidayEvent(now = new Date()): HolidayEventId {
  const month = now.getMonth() + 1;
  const day = now.getDate();
  if ((month === 12 && day >= 15) || (month === 1 && day <= 15)) return 'winter_frostfire';
  if ((month === 1 && day >= 16) || month === 2 || (month === 3 && day <= 10)) {
    return 'lunar_lantern';
  }
  if ((month === 3 && day >= 11) || month === 4 || month === 5) return 'spring_blossom';
  if (month >= 6 && month <= 8) return 'midsummer_solar';
  return 'autumn_harvest';
}

export function getHolidayCountdownLabel(ev: HolidayEventConfig, now = new Date()): string {
  const year = now.getFullYear();
  const [m, d] = ev.endMonthDay;
  let end = new Date(year, m - 1, d, 23, 59, 59);
  if (end.getTime() < now.getTime()) {
    end = new Date(year + 1, m - 1, d, 23, 59, 59);
  }
  const diffMs = Math.max(0, end.getTime() - now.getTime());
  const days = Math.floor(diffMs / (1000 * 60 * 60 * 24));
  const hours = Math.floor((diffMs / (1000 * 60 * 60)) % 24);
  if (days > 0) return `${days}d ${hours}h left`;
  return `${Math.max(1, hours)}h left`;
}

export function getHolidayEventById(id: HolidayEventId): HolidayEventConfig {
  return HOLIDAY_EVENTS.find((e) => e.id === id) ?? HOLIDAY_EVENTS[0];
}

export const GREATER_AD_POWERUPS: GreaterAdRewardOption[] = [
  {
    id: 'ad_super_nova_crate',
    title: 'Super Nova Crate',
    subtitle: '2× Color Novas + 1× Cross Beam to wipe stubborn colors and entire lanes.',
    badge: 'Most Popular',
    grants: { colorNova: 2, crossBeam: 1 },
  },
  {
    id: 'ad_cross_beam_surge',
    title: 'Cross Beam Surge',
    subtitle: '2× Cross Beams + 2× Kiln Hammers for surgical crate & Ember Keg clears.',
    badge: 'Boss Buster',
    grants: { crossBeam: 2, hammer: 2 },
  },
  {
    id: 'ad_overdrive_mix',
    title: 'Artisan Overdrive Mix',
    subtitle: '1× Color Nova + 1× Cross Beam + 2× Shuffles + 180 Coins.',
    badge: 'All-Rounder',
    grants: { colorNova: 1, crossBeam: 1, shuffle: 2, coins: 180 },
  },
];
