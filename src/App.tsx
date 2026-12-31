import { useCallback, useEffect, useState } from 'react';
import { AdScreen } from './components/AdScreen';
import { AudioThemeModal } from './components/AudioThemeModal';
import { BalancingStudio } from './components/BalancingStudio';
import { CreditsScreen } from './components/CreditsScreen';
import { GameScreen } from './components/GameScreen';
import { InstallScreen } from './components/InstallScreen';
import { LevelScreen } from './components/LevelScreen';
import { PresentationDeck } from './components/PresentationDeck';
import { OfflineIndicator } from './components/PWAInstallButton';
import { ResultScreen } from './components/ResultScreen';
import { LiveOpsModal, ShopModal } from './components/ShopAndLiveOpsModals';
import { StartScreen } from './components/StartScreen';
import { ActiveAdRequest } from './components/WebAdSystem';
import {
  DAILY_QUESTS,
  DEFAULT_AD_CONFIG,
  DEFAULT_ECONOMY,
  DEFAULT_LEVELS,
  DEFAULT_PROFILE,
  LIVEOPS_MILESTONES,
} from './data/defaultConfig';
import {
  BOARD_THEMES,
  detectCurrentHolidayEvent,
  getHolidayEventById,
} from './data/holidayEvents';
import { generateNextChapterLevels, getChapterMeta } from './data/levelGenerator';
import {
  ActiveGameSnapshot,
  AdConfig,
  AdImpressionLog,
  AppWorkspace,
  BoardThemeId,
  EconomyConfig,
  GameResultPayload,
  GreaterAdRewardOption,
  HolidayEventId,
  LevelConfig,
  MusicTrackId,
  PlayerProfile,
  ShopOffer,
  TelemetryEntry,
  TileSkinId,
  TrophyId,
} from './types/game';
import { soundEngine } from './utils/soundEngine';

const STORAGE_KEYS = {
  profile: 'sunstone_profile_v2',
  levels: 'sunstone_levels_v2',
  economy: 'sunstone_economy_v2',
  adConfig: 'sunstone_ad_config_v2',
  adLogs: 'sunstone_ad_logs_v2',
  telemetry: 'sunstone_telemetry_v2',
};

function loadFromStorage<T>(key: string, fallback: T): T {
  try {
    const raw = window.localStorage.getItem(key);
    if (!raw) return fallback;
    const parsed = JSON.parse(raw) as T;
    if (typeof fallback === 'object' && fallback !== null && !Array.isArray(fallback)) {
      return { ...fallback, ...(parsed as Record<string, unknown>) } as T;
    }
    return parsed;
  } catch {
    return fallback;
  }
}

export default function App() {
  const [workspace, setWorkspace] = useState<AppWorkspace>('START');
  const [levels, setLevels] = useState<LevelConfig[]>(() => {
    const stored = loadFromStorage<LevelConfig[]>(STORAGE_KEYS.levels, DEFAULT_LEVELS);
    if (stored.length < DEFAULT_LEVELS.length) {
      // Seamlessly upgrade returning 108-level saves to include new chapters 12–16 (158 levels)
      const customOnes = stored.filter((l) => l.isCustom);
      return [...DEFAULT_LEVELS, ...customOnes];
    }
    return stored;
  });
  const [economy, setEconomy] = useState<EconomyConfig>(() =>
    loadFromStorage(STORAGE_KEYS.economy, DEFAULT_ECONOMY)
  );
  const [adConfig, setAdConfig] = useState<AdConfig>(() => {
    const stored = loadFromStorage(STORAGE_KEYS.adConfig, DEFAULT_AD_CONFIG);
    return {
      ...stored,
      adsenseClientId: stored.adsenseClientId?.trim() || DEFAULT_AD_CONFIG.adsenseClientId,
      adsenseBannerSlotId:
        stored.adsenseBannerSlotId?.trim() || DEFAULT_AD_CONFIG.adsenseBannerSlotId,
      adsenseRectSlotId: stored.adsenseRectSlotId?.trim() || DEFAULT_AD_CONFIG.adsenseRectSlotId,
      adsenseMultiplexSlotId:
        stored.adsenseMultiplexSlotId?.trim() || DEFAULT_AD_CONFIG.adsenseMultiplexSlotId,
    };
  });
  const [adLogs, setAdLogs] = useState<AdImpressionLog[]>(() =>
    loadFromStorage(STORAGE_KEYS.adLogs, [])
  );
  const [profile, setProfile] = useState<PlayerProfile>(() => {
    const stored = loadFromStorage(STORAGE_KEYS.profile, DEFAULT_PROFILE);
    return {
      ...stored,
      boosters: {
        hammer: stored.boosters?.hammer ?? DEFAULT_PROFILE.boosters.hammer,
        shuffle: stored.boosters?.shuffle ?? DEFAULT_PROFILE.boosters.shuffle,
        crossBeam: stored.boosters?.crossBeam ?? DEFAULT_PROFILE.boosters.crossBeam,
        colorNova: stored.boosters?.colorNova ?? DEFAULT_PROFILE.boosters.colorNova,
      },
      ownedThemes: stored.ownedThemes?.length ? stored.ownedThemes : DEFAULT_PROFILE.ownedThemes,
      equippedTheme: stored.equippedTheme ?? DEFAULT_PROFILE.equippedTheme,
      ownedTileSkins: stored.ownedTileSkins?.length
        ? stored.ownedTileSkins
        : DEFAULT_PROFILE.ownedTileSkins,
      equippedTileSkin: stored.equippedTileSkin ?? DEFAULT_PROFILE.equippedTileSkin,
      ownedTrophies: stored.ownedTrophies ?? DEFAULT_PROFILE.ownedTrophies,
      equippedTrophy: stored.equippedTrophy ?? null,
      activeHolidayEventId: stored.activeHolidayEventId ?? detectCurrentHolidayEvent(),
      holidayTokens: {
        ...DEFAULT_PROFILE.holidayTokens,
        ...(stored.holidayTokens ?? {}),
      },
      claimedHolidayMilestones: stored.claimedHolidayMilestones ?? [],
      musicEnabled: stored.musicEnabled ?? DEFAULT_PROFILE.musicEnabled,
      musicVolume:
        typeof stored.musicVolume === 'number' ? stored.musicVolume : DEFAULT_PROFILE.musicVolume,
      musicTrack: stored.musicTrack ?? DEFAULT_PROFILE.musicTrack,
    };
  });
  const [telemetry, setTelemetry] = useState<TelemetryEntry[]>(() =>
    loadFromStorage(STORAGE_KEYS.telemetry, [])
  );

  const [activeLevelId, setActiveLevelId] = useState<number>(() => {
    const completed = Object.keys(
      loadFromStorage<PlayerProfile>(STORAGE_KEYS.profile, DEFAULT_PROFILE).completedLevels
    );
    return Math.min(DEFAULT_LEVELS.length, completed.length + 1);
  });
  const [gameSessionKey, setGameSessionKey] = useState<number>(1);
  const [resumeSnapshot, setResumeSnapshot] = useState<ActiveGameSnapshot | null>(null);
  const [activeResult, setActiveResult] = useState<GameResultPayload | null>(null);
  const [activeAdRequest, setActiveAdRequest] = useState<ActiveAdRequest | null>(null);
  const [mapShopOpen, setMapShopOpen] = useState(false);
  const [mapShopTab, setMapShopTab] = useState<
    'timed_event' | 'themes' | 'trophies' | 'boosters' | 'bundles'
  >('timed_event');
  const [mapLiveOpsOpen, setMapLiveOpsOpen] = useState(false);
  const [audioThemeOpen, setAudioThemeOpen] = useState(false);

  // Sync sound effects & relaxing song selection with player profile
  useEffect(() => {
    const themeMeta = BOARD_THEMES[profile.equippedTheme] ?? BOARD_THEMES.basalt_hearth;
    const resolvedSong =
      profile.musicTrack === 'auto' ? themeMeta.defaultMusicTrack : profile.musicTrack;
    soundEngine.setSfxEnabled(profile.soundEnabled);
    soundEngine.setMusicConfig({
      enabled: profile.musicEnabled,
      volume: profile.musicVolume,
      song: resolvedSong,
    });
  }, [
    profile.soundEnabled,
    profile.musicEnabled,
    profile.musicVolume,
    profile.musicTrack,
    profile.equippedTheme,
  ]);

  // Duck background music cleanly while AdScreen is active
  useEffect(() => {
    soundEngine.setAdDucking(workspace === 'AD');
  }, [workspace]);

  // Unlock Web Audio on first user gesture (iOS Safari, Android Chrome, Desktop) and pause on tab hide
  useEffect(() => {
    const handleUnlock = () => {
      soundEngine.unlock();
    };
    const handleVisibility = () => {
      soundEngine.setTabHidden(document.hidden);
    };
    window.addEventListener('pointerdown', handleUnlock, { passive: true });
    window.addEventListener('touchstart', handleUnlock, { passive: true });
    window.addEventListener('keydown', handleUnlock, { passive: true });
    document.addEventListener('visibilitychange', handleVisibility);
    return () => {
      window.removeEventListener('pointerdown', handleUnlock);
      window.removeEventListener('touchstart', handleUnlock);
      window.removeEventListener('keydown', handleUnlock);
      document.removeEventListener('visibilitychange', handleVisibility);
    };
  }, []);

  useEffect(() => {
    try {
      window.localStorage.setItem(STORAGE_KEYS.profile, JSON.stringify(profile));
      window.localStorage.setItem(STORAGE_KEYS.levels, JSON.stringify(levels));
      window.localStorage.setItem(STORAGE_KEYS.economy, JSON.stringify(economy));
      window.localStorage.setItem(STORAGE_KEYS.adConfig, JSON.stringify(adConfig));
      window.localStorage.setItem(STORAGE_KEYS.adLogs, JSON.stringify(adLogs));
      window.localStorage.setItem(STORAGE_KEYS.telemetry, JSON.stringify(telemetry));
    } catch {
      // Ignore storage quota errors
    }
  }, [adConfig, adLogs, economy, levels, profile, telemetry]);

  const activeLevel = levels.find((l) => l.id === activeLevelId) ?? levels[0];
  const activeLevelIdx = levels.findIndex((l) => l.id === activeLevel.id);
  const nextLevelObj =
    activeLevelIdx >= 0 && activeLevelIdx < levels.length - 1 ? levels[activeLevelIdx + 1] : null;

  const handleToggleSound = useCallback(() => {
    soundEngine.unlock();
    setProfile((prev) => ({ ...prev, soundEnabled: !prev.soundEnabled }));
  }, []);

  const handleToggleMusic = useCallback(() => {
    soundEngine.unlock();
    setProfile((prev) => ({ ...prev, musicEnabled: !prev.musicEnabled }));
  }, []);

  const handleChangeMusicVolume = useCallback((volume: number) => {
    soundEngine.unlock();
    setProfile((prev) => ({ ...prev, musicVolume: Math.max(0, Math.min(1, volume)) }));
  }, []);

  const handleSelectMusicTrack = useCallback((track: MusicTrackId) => {
    soundEngine.unlock();
    setProfile((prev) => ({ ...prev, musicTrack: track, musicEnabled: true }));
  }, []);

  const handleRecordTelemetry = useCallback((entry: TelemetryEntry) => {
    setTelemetry((prev) => [entry, ...prev].slice(0, 80));
  }, []);

  const handleGenerateMoreLevels = useCallback((): number => {
    const mainLevels = levels.filter((l) => !l.isCustom);
    const maxId = mainLevels.length > 0 ? Math.max(...mainLevels.map((l) => l.id)) : 158;
    const newBatch = generateNextChapterLevels(maxId, 10);
    setLevels((prev) => {
      const customs = prev.filter((l) => l.isCustom);
      const mains = prev.filter((l) => !l.isCustom);
      return [...mains, ...newBatch, ...customs];
    });
    soundEngine.playForge();
    return newBatch[0].chapterId;
  }, [levels]);

  const launchFreshLevel = useCallback((levelId: number) => {
    setActiveLevelId(levelId);
    setActiveResult(null);
    setResumeSnapshot(null);
    setGameSessionKey((k) => k + 1);
    setWorkspace('GAME');
  }, []);

  const handleStartPlay = useCallback(
    (levelId?: number) => {
      const targetId = typeof levelId === 'number' ? levelId : activeLevelId;
      launchFreshLevel(targetId);
    },
    [activeLevelId, launchFreshLevel]
  );

  // Dedicated full-viewport Clear Ad Screen launcher
  const openAdScreen = useCallback(
    (req: ActiveAdRequest, returnTo: AppWorkspace, nextOnComplete?: AppWorkspace) => {
      const targetAfterComplete = nextOnComplete ?? returnTo;

      if (!adConfig.enabled) {
        req.onComplete(false);
        setWorkspace(targetAfterComplete);
        return;
      }

      setActiveAdRequest({
        ...req,
        onComplete: (clickedSponsor) => {
          const ecpm =
            req.format === 'rewarded' ? adConfig.ecpmRewardedUsd : adConfig.ecpmInterstitialUsd;
          const estRev = ecpm / 1000 + (clickedSponsor ? 0.015 : 0);

          const log: AdImpressionLog = {
            id: `ad_${Date.now()}_${Math.random().toString(36).slice(2, 6)}`,
            timestamp: Date.now(),
            placement: req.placement,
            format: req.format,
            completed: true,
            clicked: clickedSponsor,
            estimatedRevenueUsd: estRev,
            levelId: req.levelId,
          };

          setAdLogs((prev) => [log, ...prev].slice(0, 100));
          if (req.format === 'rewarded') {
            setProfile((prev) => ({
              ...prev,
              questProgress: {
                ...prev.questProgress,
                ads_watched: prev.questProgress.ads_watched + 1,
              },
            }));
          }

          setActiveAdRequest(null);
          req.onComplete(clickedSponsor);
          setWorkspace(targetAfterComplete);
        },
        onDismiss: () => {
          setActiveAdRequest(null);
          req.onDismiss?.();
          setWorkspace(returnTo);
        },
      });
      setWorkspace('AD');
    },
    [adConfig]
  );

  const handleBannerClick = useCallback(
    (levelId: number) => {
      const log: AdImpressionLog = {
        id: `bn_${Date.now()}`,
        timestamp: Date.now(),
        placement: 'banner_web_slot',
        format: 'banner',
        completed: true,
        clicked: true,
        estimatedRevenueUsd: adConfig.ecpmBannerUsd / 1000 + 0.01,
        levelId,
      };
      setAdLogs((prev) => [log, ...prev].slice(0, 100));
      soundEngine.playCoin();
    },
    [adConfig.ecpmBannerUsd]
  );

  // Level completion / Out-of-moves handler -> transitions cleanly to Result Screen
  const handleFinishLevel = useCallback((result: GameResultPayload) => {
    setResumeSnapshot(null);
    setActiveResult(result);
    setWorkspace('RESULT');
  }, []);

  const commitOutOfMovesLoss = useCallback(
    (result: GameResultPayload) => {
      if (result.outcome !== 'out_of_moves') return;
      const stats = result.snapshot?.attemptStats;
      setProfile((prev) => ({
        ...prev,
        winStreak: 0,
        consecutiveLossesOnLevel: {
          ...prev.consecutiveLossesOnLevel,
          [result.level.id]: (prev.consecutiveLossesOnLevel[result.level.id] ?? 0) + 1,
        },
      }));
      if (stats) {
        handleRecordTelemetry({
          id: `tel_${Date.now()}`,
          timestamp: Date.now(),
          levelId: result.level.id,
          levelName: result.level.name,
          outcome: 'loss',
          movesUsed: stats.movesUsed,
          movesLeft: 0,
          score: result.score,
          stars: 0,
          specialsForged: stats.specialsForged,
          chainsTriggered: stats.chainsTriggered,
          boostersUsed: stats.boostersUsed,
          coinsEarned: 0,
          coinsSpent: stats.coinsSpent,
          gemsSpent: stats.gemsSpent,
          adTriggered: stats.adContinued,
        });
      }
    },
    [handleRecordTelemetry]
  );

  // Result Screen Actions
  const handleDoubleRewardAd = useCallback(() => {
    if (!activeResult || activeResult.outcome !== 'win' || activeResult.doubledClaimed) return;
    const bonusCoins = activeResult.coinsEarned;
    const bonusFlames = activeResult.flamesEarned;
    openAdScreen(
      {
        placement: 'rewarded_double_coins',
        format: 'rewarded',
        rewardTitle: `2× Victory Bonus (+${bonusCoins} Coins & +${bonusFlames} Flames)`,
        rewardSubtitle: 'Watch this short sponsor break to double your level rewards.',
        levelId: activeResult.level.id,
        onComplete: () => {
          setProfile((prev) => ({
            ...prev,
            coins: prev.coins + bonusCoins,
            liveOpsFlames: prev.liveOpsFlames + bonusFlames,
          }));
          setActiveResult((prev) => (prev ? { ...prev, doubledClaimed: true } : prev));
          soundEngine.playCoin();
        },
      },
      'RESULT',
      'RESULT'
    );
  }, [activeResult, openAdScreen]);

  const handleNextLevelFromResult = useCallback(() => {
    let resolvedNext = nextLevelObj;
    if (!resolvedNext) {
      // Automatically generate the next 10-level Endless Rising Kiln chapter when completing the last available level!
      const mainLevels = levels.filter((l) => !l.isCustom);
      const maxId = mainLevels.length > 0 ? Math.max(...mainLevels.map((l) => l.id)) : 158;
      const newBatch = generateNextChapterLevels(maxId, 10);
      setLevels((prev) => {
        const customs = prev.filter((l) => l.isCustom);
        const mains = prev.filter((l) => !l.isCustom);
        return [...mains, ...newBatch, ...customs];
      });
      resolvedNext = newBatch[0];
    }

    const shouldShowInterstitial =
      adConfig.enabled && profile.levelsPlayedSinceAd >= adConfig.interstitialEveryNLevels;

    if (shouldShowInterstitial) {
      setProfile((prev) => ({ ...prev, levelsPlayedSinceAd: 0 }));
      openAdScreen(
        {
          placement: 'interstitial_transition',
          format: 'interstitial',
          rewardTitle: `Up Next: Level ${resolvedNext.id} · ${resolvedNext.name}`,
          rewardSubtitle: 'Short break supporting free open-access play across all arenas.',
          levelId: activeLevel.id,
          onComplete: () => {
            setActiveLevelId(resolvedNext!.id);
            setActiveResult(null);
            setResumeSnapshot(null);
            setGameSessionKey((k) => k + 1);
          },
          onDismiss: () => {
            setActiveLevelId(resolvedNext!.id);
            setActiveResult(null);
            setResumeSnapshot(null);
            setGameSessionKey((k) => k + 1);
          },
        },
        'GAME',
        'GAME'
      );
    } else {
      launchFreshLevel(resolvedNext.id);
    }
  }, [
    activeLevel.id,
    adConfig.enabled,
    adConfig.interstitialEveryNLevels,
    launchFreshLevel,
    levels,
    nextLevelObj,
    openAdScreen,
    profile.levelsPlayedSinceAd,
  ]);

  const handleRescueWithAd = useCallback(() => {
    if (!activeResult?.snapshot) return;
    const snap = activeResult.snapshot;
    openAdScreen(
      {
        placement: 'rewarded_extra_moves',
        format: 'rewarded',
        rewardTitle: '+3 Extra Moves & Keep Your Streak',
        rewardSubtitle: 'Watch this short ad to jump right back into your current board.',
        levelId: snap.levelId,
        onComplete: () => {
          setProfile((prev) => ({
            ...prev,
            hearts: Math.min(prev.maxHearts, prev.hearts + 1),
          }));
          setResumeSnapshot({
            ...snap,
            movesLeft: 3,
            attemptStats: {
              ...snap.attemptStats,
              adContinued: true,
            },
          });
          setActiveResult(null);
          setGameSessionKey((k) => k + 1);
          soundEngine.playWin();
        },
      },
      'RESULT',
      'GAME'
    );
  }, [activeResult, openAdScreen]);

  const handleRescueWithGems = useCallback(() => {
    if (!activeResult?.snapshot) return;
    if (profile.gems < economy.extraMovesCostGems) {
      soundEngine.playInvalid();
      return;
    }
    const snap = activeResult.snapshot;
    setProfile((prev) => ({
      ...prev,
      gems: prev.gems - economy.extraMovesCostGems,
      hearts: Math.min(prev.maxHearts, prev.hearts + 1),
    }));
    setResumeSnapshot({
      ...snap,
      movesLeft: 5,
      attemptStats: {
        ...snap.attemptStats,
        gemsSpent: snap.attemptStats.gemsSpent + economy.extraMovesCostGems,
      },
    });
    setActiveResult(null);
    setGameSessionKey((k) => k + 1);
    soundEngine.playCoin();
    setWorkspace('GAME');
  }, [activeResult, economy.extraMovesCostGems, profile.gems]);

  const handleAcceptLossAndRetry = useCallback(() => {
    if (activeResult) {
      commitOutOfMovesLoss(activeResult);
    }
    launchFreshLevel(activeLevel.id);
  }, [activeLevel.id, activeResult, commitOutOfMovesLoss, launchFreshLevel]);

  const handleNavigateFromResult = useCallback(
    (target: AppWorkspace) => {
      if (activeResult && activeResult.outcome === 'out_of_moves') {
        commitOutOfMovesLoss(activeResult);
      }
      setActiveResult(null);
      setWorkspace(target);
    },
    [activeResult, commitOutOfMovesLoss]
  );

  // Studio / Config Handlers
  const handleUpdateLevel = useCallback((levelId: number, patch: Partial<LevelConfig>) => {
    setLevels((prev) => prev.map((l) => (l.id === levelId ? { ...l, ...patch } : l)));
  }, []);

  const handleResetLevels = useCallback(() => {
    setLevels(DEFAULT_LEVELS);
    setActiveLevelId(1);
  }, []);

  const handleUpdateEconomy = useCallback((patch: Partial<EconomyConfig>) => {
    setEconomy((prev) => ({ ...prev, ...patch }));
  }, []);

  const handleResetEconomy = useCallback(() => {
    setEconomy(DEFAULT_ECONOMY);
  }, []);

  const handleUpdateAdConfig = useCallback((patch: Partial<AdConfig>) => {
    setAdConfig((prev) => ({ ...prev, ...patch }));
  }, []);

  const handleResetAdConfig = useCallback(() => {
    setAdConfig(DEFAULT_AD_CONFIG);
  }, []);

  const handleSaveAndPlayCustomLevel = useCallback(
    (customLevel: LevelConfig) => {
      setLevels((prev) => {
        const withoutOldCustom = prev.filter((l) => l.id !== customLevel.id);
        return [...withoutOldCustom, customLevel];
      });
      launchFreshLevel(customLevel.id);
    },
    [launchFreshLevel]
  );

  const handleBuyOffer = useCallback(
    (offer: ShopOffer): { ok: boolean; message: string } => {
      if (offer.costType === 'coins' && profile.coins < offer.costAmount) {
        soundEngine.playInvalid();
        return { ok: false, message: `Not enough Coins (needs ${offer.costAmount}).` };
      }
      if (offer.costType === 'gems' && profile.gems < offer.costAmount) {
        soundEngine.playInvalid();
        return { ok: false, message: `Not enough Gems (needs ${offer.costAmount}).` };
      }

      soundEngine.playCoin();
      setProfile((prev) => {
        const nextThemes =
          offer.grants.themeId && !prev.ownedThemes.includes(offer.grants.themeId)
            ? [...prev.ownedThemes, offer.grants.themeId]
            : prev.ownedThemes;
        const nextSkins =
          offer.grants.tileSkinId && !prev.ownedTileSkins.includes(offer.grants.tileSkinId)
            ? [...prev.ownedTileSkins, offer.grants.tileSkinId]
            : prev.ownedTileSkins;
        const nextTrophies =
          offer.grants.trophyId && !prev.ownedTrophies.includes(offer.grants.trophyId)
            ? [...prev.ownedTrophies, offer.grants.trophyId]
            : prev.ownedTrophies;

        return {
          ...prev,
          coins:
            prev.coins -
            (offer.costType === 'coins' ? offer.costAmount : 0) +
            (offer.grants.coins ?? 0),
          gems:
            prev.gems -
            (offer.costType === 'gems' ? offer.costAmount : 0) +
            (offer.grants.gems ?? 0),
          hearts: offer.grants.hearts ? Math.max(prev.hearts, offer.grants.hearts) : prev.hearts,
          boosters: {
            hammer: prev.boosters.hammer + (offer.grants.hammer ?? 0),
            shuffle: prev.boosters.shuffle + (offer.grants.shuffle ?? 0),
            crossBeam: prev.boosters.crossBeam + (offer.grants.crossBeam ?? 0),
            colorNova: prev.boosters.colorNova + (offer.grants.colorNova ?? 0),
          },
          ownedThemes: nextThemes,
          equippedTheme: offer.grants.themeId ?? prev.equippedTheme,
          ownedTileSkins: nextSkins,
          equippedTileSkin: offer.grants.tileSkinId ?? prev.equippedTileSkin,
          ownedTrophies: nextTrophies,
          equippedTrophy: offer.grants.trophyId ?? prev.equippedTrophy,
        };
      });

      return { ok: true, message: `Unlocked ${offer.name}!` };
    },
    [profile.coins, profile.gems]
  );

  const handleEquipTheme = useCallback((themeId: BoardThemeId) => {
    soundEngine.playForge();
    setProfile((prev) =>
      prev.ownedThemes.includes(themeId) ? { ...prev, equippedTheme: themeId } : prev
    );
  }, []);

  const handleEquipTileSkin = useCallback((skinId: TileSkinId) => {
    soundEngine.playForge();
    setProfile((prev) =>
      prev.ownedTileSkins.includes(skinId) ? { ...prev, equippedTileSkin: skinId } : prev
    );
  }, []);

  const handleEquipTrophy = useCallback((trophyId: TrophyId | null) => {
    soundEngine.playCoin();
    setProfile((prev) => {
      if (trophyId === null) return { ...prev, equippedTrophy: null };
      return prev.ownedTrophies.includes(trophyId) ? { ...prev, equippedTrophy: trophyId } : prev;
    });
  }, []);

  const handleSelectHolidayEvent = useCallback((eventId: HolidayEventId) => {
    setProfile((prev) => ({ ...prev, activeHolidayEventId: eventId }));
  }, []);

  const handleClaimHolidayMilestone = useCallback(
    (eventId: HolidayEventId, milestoneId: string) => {
      const ev = getHolidayEventById(eventId);
      const milestone = ev.milestones.find((m) => m.id === milestoneId);
      if (!milestone) return;
      soundEngine.playWin();

      setProfile((prev) => {
        const tokens = prev.holidayTokens[eventId] ?? 0;
        if (prev.claimedHolidayMilestones.includes(milestoneId) || tokens < milestone.tokensRequired) {
          return prev;
        }
        const unlockedTheme =
          milestone.rewardType === 'theme' && milestone.unlockId
            ? (milestone.unlockId as BoardThemeId)
            : null;
        const unlockedSkin =
          milestone.rewardType === 'tileSkin' && milestone.unlockId
            ? (milestone.unlockId as TileSkinId)
            : null;
        const unlockedTrophy =
          milestone.rewardType === 'trophy' && milestone.unlockId
            ? (milestone.unlockId as TrophyId)
            : null;

        return {
          ...prev,
          claimedHolidayMilestones: [...prev.claimedHolidayMilestones, milestoneId],
          coins: prev.coins + (milestone.rewardType === 'coins' ? milestone.amount : 0),
          gems: prev.gems + (milestone.rewardType === 'gems' ? milestone.amount : 0),
          boosters: {
            hammer: prev.boosters.hammer + (milestone.rewardType === 'hammer' ? milestone.amount : 0),
            shuffle: prev.boosters.shuffle + (milestone.rewardType === 'shuffle' ? milestone.amount : 0),
            crossBeam:
              prev.boosters.crossBeam + (milestone.rewardType === 'crossBeam' ? milestone.amount : 0),
            colorNova:
              prev.boosters.colorNova +
              (milestone.rewardType === 'colorNova' || milestone.rewardType === 'trophy'
                ? milestone.amount
                : 0),
          },
          ownedThemes:
            unlockedTheme && !prev.ownedThemes.includes(unlockedTheme)
              ? [...prev.ownedThemes, unlockedTheme]
              : prev.ownedThemes,
          equippedTheme: unlockedTheme ?? prev.equippedTheme,
          ownedTileSkins:
            unlockedSkin && !prev.ownedTileSkins.includes(unlockedSkin)
              ? [...prev.ownedTileSkins, unlockedSkin]
              : prev.ownedTileSkins,
          equippedTileSkin: unlockedSkin ?? prev.equippedTileSkin,
          ownedTrophies:
            unlockedTrophy && !prev.ownedTrophies.includes(unlockedTrophy)
              ? [...prev.ownedTrophies, unlockedTrophy]
              : prev.ownedTrophies,
          equippedTrophy: unlockedTrophy ?? prev.equippedTrophy,
        };
      });
    },
    []
  );

  const handleWatchGreaterPowerUpAd = useCallback(
    (option: GreaterAdRewardOption, returnTo: AppWorkspace) => {
      setMapShopOpen(false);
      openAdScreen(
        {
          placement: 'rewarded_free_booster',
          format: 'rewarded',
          rewardTitle: `${option.title} Unlocked`,
          rewardSubtitle: option.subtitle,
          levelId: activeLevelId,
          onComplete: () => {
            setProfile((prev) => ({
              ...prev,
              coins: prev.coins + (option.grants.coins ?? 0),
              gems: prev.gems + (option.grants.gems ?? 0),
              boosters: {
                hammer: prev.boosters.hammer + (option.grants.hammer ?? 0),
                shuffle: prev.boosters.shuffle + (option.grants.shuffle ?? 0),
                crossBeam: prev.boosters.crossBeam + (option.grants.crossBeam ?? 0),
                colorNova: prev.boosters.colorNova + (option.grants.colorNova ?? 0),
              },
            }));
            soundEngine.playWin();
          },
        },
        returnTo,
        returnTo
      );
    },
    [activeLevelId, openAdScreen]
  );

  const handleClaimMilestone = useCallback((milestoneId: string) => {
    const milestone = LIVEOPS_MILESTONES.find((m) => m.id === milestoneId);
    if (!milestone) return;
    soundEngine.playWin();
    setProfile((prev) => {
      if (
        prev.claimedMilestones.includes(milestoneId) ||
        prev.liveOpsFlames < milestone.flamesRequired
      ) {
        return prev;
      }
      return {
        ...prev,
        claimedMilestones: [...prev.claimedMilestones, milestoneId],
        coins: prev.coins + (milestone.rewardType === 'coins' ? milestone.amount : 0),
        gems: prev.gems + (milestone.rewardType === 'gems' ? milestone.amount : 0),
        boosters: {
          hammer:
            prev.boosters.hammer + (milestone.rewardType === 'hammer' ? milestone.amount : 0),
          shuffle:
            prev.boosters.shuffle + (milestone.rewardType === 'shuffle' ? milestone.amount : 0),
          crossBeam:
            prev.boosters.crossBeam +
            (milestone.rewardType === 'crossBeam' ? milestone.amount : 0),
          colorNova:
            prev.boosters.colorNova +
            (milestone.rewardType === 'colorNova' ? milestone.amount : 0),
        },
      };
    });
  }, []);

  const handleClaimChapterChest = useCallback((chapterId: number) => {
    const ch = getChapterMeta(chapterId);
    soundEngine.playWin();
    setProfile((prev) => {
      if (prev.claimedChapterChests.includes(chapterId)) return prev;
      return {
        ...prev,
        claimedChapterChests: [...prev.claimedChapterChests, chapterId],
        coins: prev.coins + ch.chestCoins,
        gems: prev.gems + ch.chestGems,
      };
    });
  }, []);

  const handleClaimQuest = useCallback((questId: string) => {
    const quest = DAILY_QUESTS.find((q) => q.id === questId);
    if (!quest) return;
    soundEngine.playCoin();
    setProfile((prev) => {
      if (prev.claimedQuests.includes(questId)) return prev;
      return {
        ...prev,
        claimedQuests: [...prev.claimedQuests, questId],
        coins: prev.coins + quest.rewardCoins,
        gems: prev.gems + quest.rewardGems,
      };
    });
  }, []);

  const handleSpinWheel = useCallback((usedAd: boolean): { label: string } => {
    const prizes = [
      { label: '+180 Coins', coins: 180 },
      { label: '+15 Sun Gems', gems: 15 },
      { label: '+2 Kiln Hammers', hammer: 2 },
      { label: '+1 Cross Beam', crossBeam: 1 },
      { label: '+1 Color Nova', colorNova: 1 },
      { label: '+280 Coins & +1 Shuffle', coins: 280, shuffle: 1 },
    ];
    const picked = prizes[Math.floor(Math.random() * prizes.length)];
    soundEngine.playWin();
    setProfile((prev) => ({
      ...prev,
      freeSpinsLeft: usedAd ? prev.freeSpinsLeft : Math.max(0, prev.freeSpinsLeft - 1),
      coins: prev.coins + (picked.coins ?? 0),
      gems: prev.gems + (picked.gems ?? 0),
      boosters: {
        hammer: prev.boosters.hammer + (picked.hammer ?? 0),
        shuffle: prev.boosters.shuffle + (picked.shuffle ?? 0),
        crossBeam: prev.boosters.crossBeam + (picked.crossBeam ?? 0),
        colorNova: prev.boosters.colorNova + (picked.colorNova ?? 0),
      },
    }));
    return { label: picked.label };
  }, []);

  return (
    <>
      {/* 1. START SCREEN */}
      {workspace === 'START' && (
        <StartScreen
          profile={profile}
          levels={levels}
          adConfig={adConfig}
          onStartPlay={handleStartPlay}
          onNavigate={setWorkspace}
          onToggleSound={handleToggleSound}
          onOpenAudioTheme={() => {
            soundEngine.unlock();
            setAudioThemeOpen(true);
          }}
        />
      )}

      {/* 2. LEVEL SELECT SCREEN */}
      {workspace === 'LEVELS' && (
        <>
          <LevelScreen
            levels={levels}
            profile={profile}
            adConfig={adConfig}
            onSelectLevel={launchFreshLevel}
            onGenerateMoreLevels={handleGenerateMoreLevels}
            onClaimChapterChest={handleClaimChapterChest}
            onClaimQuest={handleClaimQuest}
            onSpinWheel={handleSpinWheel}
            onTriggerAdSpin={() =>
              openAdScreen(
                {
                  placement: 'rewarded_lucky_wheel',
                  format: 'rewarded',
                  rewardTitle: 'Free Lucky Wheel Spin',
                  rewardSubtitle: 'Watch this short ad to win Coins, Sun Gems, Cross Beams, or Color Novas.',
                  levelId: activeLevelId,
                  onComplete: () => {
                    handleSpinWheel(true);
                  },
                },
                'LEVELS',
                'LEVELS'
              )
            }
            onTriggerAdHeartRefill={() =>
              openAdScreen(
                {
                  placement: 'rewarded_heart_refill',
                  format: 'rewarded',
                  rewardTitle: '+2 Free Hearts',
                  rewardSubtitle: 'Watch this short ad to top up your hearts and keep playing.',
                  levelId: activeLevelId,
                  onComplete: () => {
                    setProfile((prev) => ({
                      ...prev,
                      hearts: Math.min(prev.maxHearts, prev.hearts + 2),
                    }));
                    soundEngine.playCoin();
                  },
                },
                'LEVELS',
                'LEVELS'
              )
            }
            onBannerClick={handleBannerClick}
            onToggleSandboxUnlock={() =>
              setProfile((prev) => ({ ...prev, unlockAllSandbox: !prev.unlockAllSandbox }))
            }
            onToggleSound={handleToggleSound}
            onOpenAudioTheme={() => {
              soundEngine.unlock();
              setAudioThemeOpen(true);
            }}
            onOpenShop={() => {
              setMapShopTab('timed_event');
              setMapShopOpen(true);
            }}
            onOpenLiveOps={() => setMapLiveOpsOpen(true)}
            onNavigate={setWorkspace}
          />
          {mapShopOpen && (
            <ShopModal
              profile={profile}
              initialTab={mapShopTab}
              onBuyOffer={handleBuyOffer}
              onEquipTheme={handleEquipTheme}
              onEquipTileSkin={handleEquipTileSkin}
              onEquipTrophy={handleEquipTrophy}
              onWatchGreaterPowerUpAd={(opt) => handleWatchGreaterPowerUpAd(opt, 'LEVELS')}
              onClose={() => setMapShopOpen(false)}
            />
          )}
          {mapLiveOpsOpen && (
            <LiveOpsModal
              profile={profile}
              onClaimMilestone={handleClaimMilestone}
              onClaimHolidayMilestone={handleClaimHolidayMilestone}
              onSelectHolidayEvent={handleSelectHolidayEvent}
              onOpenShopTimed={() => {
                setMapLiveOpsOpen(false);
                setMapShopTab('timed_event');
                setMapShopOpen(true);
              }}
              onClose={() => setMapLiveOpsOpen(false)}
            />
          )}
        </>
      )}

      {/* 3. GAME SCREEN */}
      {workspace === 'GAME' && (
        <GameScreen
          key={`${activeLevel.id}_${gameSessionKey}`}
          activeLevel={activeLevel}
          resumeSnapshot={resumeSnapshot}
          economy={economy}
          adConfig={adConfig}
          profile={profile}
          onConsumeResumeSnapshot={() => setResumeSnapshot(null)}
          onPreserveSnapshot={(snap) => setResumeSnapshot(snap)}
          onFinishLevel={handleFinishLevel}
          onNavigate={setWorkspace}
          onToggleSound={handleToggleSound}
          onOpenAudioTheme={() => {
            soundEngine.unlock();
            setAudioThemeOpen(true);
          }}
          onUpdateProfile={setProfile}
          onBuyOffer={handleBuyOffer}
          onEquipTheme={handleEquipTheme}
          onEquipTileSkin={handleEquipTileSkin}
          onEquipTrophy={handleEquipTrophy}
          onClaimMilestone={handleClaimMilestone}
          onClaimHolidayMilestone={handleClaimHolidayMilestone}
          onSelectHolidayEvent={handleSelectHolidayEvent}
          onWatchGreaterPowerUpAd={(opt) => handleWatchGreaterPowerUpAd(opt, 'GAME')}
          onRecordTelemetry={handleRecordTelemetry}
          onTriggerAd={(req) => openAdScreen(req, 'GAME', 'GAME')}
          onBannerClick={handleBannerClick}
        />
      )}

      {/* 4. RESULT SCREEN */}
      {workspace === 'RESULT' && activeResult && (
        <ResultScreen
          result={activeResult}
          profile={profile}
          economy={economy}
          adConfig={adConfig}
          hasNextLevel={Boolean(nextLevelObj)}
          onDoubleRewardAd={handleDoubleRewardAd}
          onNextLevel={handleNextLevelFromResult}
          onReplayLevel={() => launchFreshLevel(activeResult.level.id)}
          onRescueWithAd={handleRescueWithAd}
          onRescueWithGems={handleRescueWithGems}
          onAcceptLossAndRetry={handleAcceptLossAndRetry}
          onNavigate={handleNavigateFromResult}
        />
      )}

      {/* 5. CLEAR AD SCREEN */}
      {workspace === 'AD' && activeAdRequest && (
        <AdScreen request={activeAdRequest} adConfig={adConfig} />
      )}

      {/* 6. INSTALL APP SCREEN */}
      {workspace === 'INSTALL' && (
        <InstallScreen
          adConfig={adConfig}
          onNavigate={setWorkspace}
          onStartPlay={() => handleStartPlay()}
        />
      )}

      {/* 7. CREDIT SCREEN (with Privacy, Terms & Optional Creator Tools) */}
      {workspace === 'CREDITS' && <CreditsScreen adConfig={adConfig} onNavigate={setWorkspace} />}

      {/* OPTIONAL CREATOR & PUBLISHER TOOLS (accessible from Credits Screen) */}
      {workspace === 'PRESENTATION' && (
        <PresentationDeck
          levels={levels}
          economy={economy}
          telemetry={telemetry}
          onNavigate={setWorkspace}
          onJumpToLevel={launchFreshLevel}
        />
      )}

      {workspace === 'BALANCING' && (
        <BalancingStudio
          levels={levels}
          economy={economy}
          adConfig={adConfig}
          adLogs={adLogs}
          telemetry={telemetry}
          onUpdateLevel={handleUpdateLevel}
          onResetLevels={handleResetLevels}
          onUpdateEconomy={handleUpdateEconomy}
          onResetEconomy={handleResetEconomy}
          onUpdateAdConfig={handleUpdateAdConfig}
          onResetAdConfig={handleResetAdConfig}
          onClearAdLogs={() => setAdLogs([])}
          onTriggerAd={(req) => openAdScreen(req, 'BALANCING', 'BALANCING')}
          onSaveAndPlayCustomLevel={handleSaveAndPlayCustomLevel}
          onPlayLevel={launchFreshLevel}
          onClearTelemetry={() => setTelemetry([])}
          onNavigate={setWorkspace}
        />
      )}

      {audioThemeOpen && (
        <AudioThemeModal
          profile={profile}
          onToggleSound={handleToggleSound}
          onToggleMusic={handleToggleMusic}
          onChangeMusicVolume={handleChangeMusicVolume}
          onSelectMusicTrack={handleSelectMusicTrack}
          onEquipTheme={handleEquipTheme}
          onOpenShopThemes={() => {
            setWorkspace('LEVELS');
            setMapShopTab('themes');
            setMapShopOpen(true);
          }}
          onClose={() => setAudioThemeOpen(false)}
        />
      )}

      <OfflineIndicator />
    </>
  );
}
