import { useCallback, useEffect, useRef, useState } from 'react';
import {
  BookmarkCheck,
  Bot,
  ChevronLeft,
  ChevronRight,
  Columns2,
  Compass,
  Download,
  EyeOff,
  FolderTree,
  HeartHandshake,
  Hourglass,
  Image as ImageIcon,
  Loader2,
  Maximize2,
  Menu,
  Moon,
  Orbit,
  SlidersHorizontal,
  Sparkles,
  Star,
  Sun,
} from 'lucide-react';
import {
  calculateNatalChart,
  calculateProgressions,
  calculateSynastry,
  calculateTransitSnapshot,
  controlDesktopBrowser,
  deleteProfile,
  getDesktopState,
  listProfiles,
  listSavedReadings,
  saveProfile,
} from './api/client';
import { AiExportPanel } from './components/panels/AiExportPanel';
import { AboutModal } from './components/panels/AboutModal';
import { AboutPopover } from './components/panels/AboutPopover';
import { AskGeminiModal } from './components/panels/AskGeminiModal';
import { BirthFormPanel } from './components/panels/BirthFormPanel';
import { ExplorerPanel } from './components/panels/ExplorerPanel';
import { NatalPanel } from './components/panels/NatalPanel';
import { ProgressionsPanel } from './components/panels/ProgressionsPanel';
import { StarsAndPartsPanel } from './components/panels/StarsAndPartsPanel';
import {
  SynastryPanel,
  type SynastryParams,
} from './components/panels/SynastryPanel';
import {
  TransitsPanel,
  type TransitSnapshotParams,
} from './components/panels/TransitsPanel';
import {
  DEFAULT_BIRTH_DATA,
  DEFAULT_PARTNER_DATA,
  formatLocalNowTime,
  formatLocalToday,
  getBrowserUtcOffsetHours,
} from './components/panels/astroTooltips';
import { ZodiacWheel } from './components/wheel/ZodiacWheel';
import { LanguageProvider } from './i18n/LanguageContext';
import { interpolate } from './i18n/translations';
import { useLanguage } from './i18n/useLanguage';
import type {
  BirthDataInput,
  BrowserControlAction,
  DesktopStateResponse,
  LanguageCode,
  NatalChartResponse,
  ProgressionResponse,
  SavedProfile,
  SavedReadingItem,
  SynastryResponse,
  TransitSnapshotResponse,
} from './types/astrology';
import {
  downloadChartAsPng,
  downloadChartAsSvg,
} from './utils/exportChartImage';

type AnalysisTab =
  | 'natal'
  | 'transits'
  | 'progressions'
  | 'synastry'
  | 'stars_parts'
  | 'ai_export';

type RingMode = 'natal' | 'transit' | 'progression' | 'synastry';
type SidebarMode = 'form' | 'explorer';

interface ToastState {
  id: number;
  message: string;
  kind: 'success' | 'error' | 'info';
}

const LANG_OPTIONS: Array<{ code: LanguageCode; label: string }> = [
  { code: 'tr', label: 'TR' },
  { code: 'en', label: 'EN' },
  { code: 'fr', label: 'FR' },
];

function sanitizeFilename(raw: string): string {
  return (
    raw
      .toLowerCase()
      .replace(/[^a-z0-9çğıöşü_-]+/gi, '-')
      .replace(/^-+|-+$/g, '') || 'astrologer-chart'
  );
}

function getWindowDesktopFlag(): boolean {
  return Boolean(
    (window as unknown as { __ASTRO_DESKTOP__?: boolean }).__ASTRO_DESKTOP__,
  );
}

function AppContent() {
  const { lang, setLang, t } = useLanguage();

  const [theme, setTheme] = useState<'dark' | 'light'>(() => {
    try {
      const saved = window.localStorage.getItem('astrologer_theme');
      return saved === 'light' ? 'light' : 'dark';
    } catch {
      return 'dark';
    }
  });

  const [birthData, setBirthData] = useState<BirthDataInput>(DEFAULT_BIRTH_DATA);
  const [partnerData, setPartnerData] =
    useState<BirthDataInput>(DEFAULT_PARTNER_DATA);

  const [natalChart, setNatalChart] = useState<NatalChartResponse | null>(null);
  const [isCalculatingNatal, setIsCalculatingNatal] = useState(true);
  const [natalError, setNatalError] = useState<string | null>(null);

  const [profiles, setProfiles] = useState<SavedProfile[]>([]);
  const [activeProfileId, setActiveProfileId] = useState<string | null>(null);
  const [isSavingProfile, setIsSavingProfile] = useState(false);

  // Phase 2: Explorer, Readings & Desktop Browser State
  const [sidebarMode, setSidebarMode] = useState<SidebarMode>('form');
  const [savedReadings, setSavedReadings] = useState<SavedReadingItem[]>([]);
  const [desktopState, setDesktopState] = useState<DesktopStateResponse | null>(
    null,
  );
  const [isAskModalOpen, setIsAskModalOpen] = useState(false);
  const [isAboutOpen, setIsAboutOpen] = useState(false);
  const [isBrowserActionBusy, setIsBrowserActionBusy] = useState(false);

  const [activeTab, setActiveTab] = useState<AnalysisTab>('natal');
  const [ringMode, setRingMode] = useState<RingMode>('natal');
  const [showMinorAspects, setShowMinorAspects] = useState(false);
  const [selectedPlanetId, setSelectedPlanetId] = useState<string | null>(null);

  // Desktop sidebar collapse + mobile drawer state
  const [isDesktopSidebarOpen, setIsDesktopSidebarOpen] = useState(true);
  const [isMobileDrawerOpen, setIsMobileDrawerOpen] = useState(false);

  // Transit Snapshot State
  const [transitParams, setTransitParams] = useState<TransitSnapshotParams>(
    () => ({
      transit_date: formatLocalToday(),
      transit_time: formatLocalNowTime(),
      transit_utc_offset_hours: getBrowserUtcOffsetHours(),
      orb_mode: 'tight_1deg',
      slow_planets_only: false,
    }),
  );
  const [transitSnapshot, setTransitSnapshot] =
    useState<TransitSnapshotResponse | null>(null);
  const [isLoadingTransit, setIsLoadingTransit] = useState(false);
  const [transitError, setTransitError] = useState<string | null>(null);

  // Secondary Progressions State
  const [progressionDate, setProgressionDate] = useState<string>(() =>
    formatLocalToday(),
  );
  const [progressionData, setProgressionData] =
    useState<ProgressionResponse | null>(null);
  const [isLoadingProgression, setIsLoadingProgression] = useState(false);
  const [progressionError, setProgressionError] = useState<string | null>(null);

  // Synastry State
  const [synastryParams, setSynastryParams] = useState<SynastryParams>({
    orb_mode: 'standard',
    include_minor_aspects: false,
  });
  const [synastryData, setSynastryData] = useState<SynastryResponse | null>(
    null,
  );
  const [isLoadingSynastry, setIsLoadingSynastry] = useState(false);
  const [synastryError, setSynastryError] = useState<string | null>(null);

  // Toast Notification
  const [toast, setToast] = useState<ToastState | null>(null);
  const toastTimerRef = useRef<number | null>(null);

  // Latest refs for async sync & language re-fetch
  const birthDataRef = useRef(birthData);
  const partnerDataRef = useRef(partnerData);
  const langRef = useRef(lang);
  const hasBootstrappedRef = useRef(false);

  useEffect(() => {
    birthDataRef.current = birthData;
  }, [birthData]);

  useEffect(() => {
    partnerDataRef.current = partnerData;
  }, [partnerData]);

  useEffect(() => {
    langRef.current = lang;
  }, [lang]);

  const notify = useCallback(
    (message: string, kind: 'success' | 'error' | 'info' = 'info') => {
      const id = Date.now();
      setToast({ id, message, kind });
      if (toastTimerRef.current !== null) {
        window.clearTimeout(toastTimerRef.current);
      }
      toastTimerRef.current = window.setTimeout(() => {
        setToast((prev) => (prev?.id === id ? null : prev));
      }, 3600);
    },
    [],
  );

  const refreshSavedReadings = useCallback(async () => {
    try {
      const items = await listSavedReadings();
      setSavedReadings(items);
    } catch {
      // Ignore quietly if archive endpoint isn't available yet
    }
  }, []);

  const refreshDesktopState = useCallback(async () => {
    try {
      const state = await getDesktopState();
      setDesktopState(state);
    } catch {
      // Ignore in pure web mode if endpoint errors
    }
  }, []);

  // Sync theme & HTML lang + title
  useEffect(() => {
    document.documentElement.setAttribute('data-theme', theme);
    try {
      window.localStorage.setItem('astrologer_theme', theme);
    } catch {
      // Ignore storage failures in restricted contexts
    }
  }, [theme]);

  useEffect(() => {
    document.documentElement.lang = lang;
    document.title = `${t.app.title} — Riffs & Rivets`;
  }, [lang, t.app.title]);

  // Listen for native desktop browser capture event
  useEffect(() => {
    const handleArchiveUpdated = () => {
      void refreshSavedReadings();
      notify(t.geminiBridge.archiveUpdatedToast, 'success');
    };
    window.addEventListener('astro-archive-updated', handleArchiveUpdated);
    return () => {
      window.removeEventListener('astro-archive-updated', handleArchiveUpdated);
    };
  }, [refreshSavedReadings, notify, t.geminiBridge.archiveUpdatedToast]);

  const fetchTransitSnapshot = useCallback(
    async (
      natalOverride?: BirthDataInput,
      paramsOverride?: TransitSnapshotParams,
      langOverride?: LanguageCode,
    ) => {
      const activeLang = langOverride ?? langRef.current;
      const natalInput = {
        ...(natalOverride ?? birthDataRef.current),
        lang: activeLang,
      };
      const params = paramsOverride ?? transitParams;
      setIsLoadingTransit(true);
      setTransitError(null);
      try {
        const res = await calculateTransitSnapshot({
          natal: natalInput,
          transit_date: params.transit_date,
          transit_time: params.transit_time,
          transit_utc_offset_hours: params.transit_utc_offset_hours,
          orb_mode: params.orb_mode,
          slow_planets_only: params.slow_planets_only,
          lang: activeLang,
        });
        setTransitSnapshot(res);
      } catch (err) {
        setTransitError(
          err instanceof Error ? err.message : t.app.genericTransitError,
        );
      } finally {
        setIsLoadingTransit(false);
      }
    },
    [transitParams, t.app.genericTransitError],
  );

  const fetchProgression = useCallback(
    async (
      natalOverride?: BirthDataInput,
      dateOverride?: string,
      langOverride?: LanguageCode,
    ) => {
      const activeLang = langOverride ?? langRef.current;
      const natalInput = {
        ...(natalOverride ?? birthDataRef.current),
        lang: activeLang,
      };
      const targetDate = dateOverride ?? progressionDate;
      setIsLoadingProgression(true);
      setProgressionError(null);
      try {
        const res = await calculateProgressions({
          natal: natalInput,
          target_date: targetDate,
          lang: activeLang,
        });
        setProgressionData(res);
      } catch (err) {
        setProgressionError(
          err instanceof Error ? err.message : t.app.genericProgressionError,
        );
      } finally {
        setIsLoadingProgression(false);
      }
    },
    [progressionDate, t.app.genericProgressionError],
  );

  const fetchSynastry = useCallback(
    async (
      person1Override?: BirthDataInput,
      person2Override?: BirthDataInput,
      paramsOverride?: SynastryParams,
      langOverride?: LanguageCode,
    ) => {
      const activeLang = langOverride ?? langRef.current;
      const p1 = {
        ...(person1Override ?? birthDataRef.current),
        lang: activeLang,
      };
      const p2 = {
        ...(person2Override ?? partnerDataRef.current),
        lang: activeLang,
      };
      const params = paramsOverride ?? synastryParams;
      setIsLoadingSynastry(true);
      setSynastryError(null);
      try {
        const res = await calculateSynastry({
          person1: p1,
          person2: p2,
          orb_mode: params.orb_mode,
          include_minor_aspects: params.include_minor_aspects,
          lang: activeLang,
        });
        setSynastryData(res);
      } catch (err) {
        setSynastryError(
          err instanceof Error ? err.message : t.app.genericSynastryError,
        );
      } finally {
        setIsLoadingSynastry(false);
      }
    },
    [synastryParams, t.app.genericSynastryError],
  );

  const runNatalCalculation = useCallback(
    async (
      dataOverride?: BirthDataInput,
      options?: {
        syncRing?: RingMode;
        syncTab?: AnalysisTab;
        langOverride?: LanguageCode;
      },
    ) => {
      const activeLang = options?.langOverride ?? langRef.current;
      const target: BirthDataInput = {
        ...(dataOverride ?? birthDataRef.current),
        lang: activeLang,
      };
      setIsCalculatingNatal(true);
      setNatalError(null);
      setSelectedPlanetId(null);

      try {
        const res = await calculateNatalChart(target);
        setNatalChart(res);
        setTransitSnapshot(null);
        setProgressionData(null);
        setSynastryData(null);

        const currentRing = options?.syncRing ?? ringMode;
        const currentTab = options?.syncTab ?? activeTab;

        if (currentRing === 'transit' || currentTab === 'transits') {
          void fetchTransitSnapshot(target, undefined, activeLang);
        }
        if (currentRing === 'progression' || currentTab === 'progressions') {
          void fetchProgression(target, undefined, activeLang);
        }
        if (currentRing === 'synastry' || currentTab === 'synastry') {
          void fetchSynastry(target, undefined, undefined, activeLang);
        }
      } catch (err) {
        setNatalError(
          err instanceof Error ? err.message : t.app.genericNatalError,
        );
      } finally {
        setIsCalculatingNatal(false);
      }
    },
    [
      activeTab,
      ringMode,
      fetchTransitSnapshot,
      fetchProgression,
      fetchSynastry,
      t.app.genericNatalError,
    ],
  );

  // Startup: Load profiles, readings, desktop state; auto-load first profile or default
  useEffect(() => {
    let cancelled = false;
    async function bootstrap() {
      let initialData = DEFAULT_BIRTH_DATA;

      void refreshDesktopState();
      void refreshSavedReadings();

      try {
        const loadedProfiles = await listProfiles();
        if (!cancelled) {
          setProfiles(loadedProfiles);
          if (loadedProfiles.length > 0) {
            initialData = loadedProfiles[0].birth_data;
            setActiveProfileId(loadedProfiles[0].id);
            setBirthData(initialData);
          }
          if (loadedProfiles.length >= 2) {
            setPartnerData(loadedProfiles[1].birth_data);
          }
        }
      } catch {
        // Fallback silently to defaults
      }

      if (!cancelled) {
        await runNatalCalculation(initialData, {
          syncRing: 'natal',
          syncTab: 'natal',
          langOverride: langRef.current,
        });
        hasBootstrappedRef.current = true;
      }
    }
    void bootstrap();
    return () => {
      cancelled = true;
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  // Re-calculate active charts when language changes after bootstrap
  useEffect(() => {
    if (!hasBootstrappedRef.current) return;
    void runNatalCalculation(birthDataRef.current, { langOverride: lang });
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [lang]);

  const handleSelectProfile = (profile: SavedProfile) => {
    setBirthData(profile.birth_data);
    setActiveProfileId(profile.id);
    void runNatalCalculation(profile.birth_data);
    notify(
      interpolate(t.app.toastProfileLoaded, { name: profile.birth_data.name }),
      'info',
    );
  };

  const handleLoadExplorerPerson1 = (
    nextBirth: BirthDataInput,
    profileId?: string,
  ) => {
    setBirthData(nextBirth);
    setActiveProfileId(profileId ?? null);
    void runNatalCalculation(nextBirth);
  };

  const handleLoadExplorerPerson2 = (nextPartner: BirthDataInput) => {
    setPartnerData(nextPartner);
    setActiveTab('synastry');
    setRingMode('synastry');
    void fetchSynastry(birthDataRef.current, nextPartner);
  };

  const handleSaveProfile = async (notes?: string) => {
    setIsSavingProfile(true);
    try {
      const saved = await saveProfile({
        birth_data: birthData,
        notes: notes ?? '',
        id: activeProfileId ?? undefined,
      });
      setProfiles((prev) => {
        const exists = prev.some((p) => p.id === saved.id);
        if (exists) {
          return prev.map((p) => (p.id === saved.id ? saved : p));
        }
        return [saved, ...prev];
      });
      setActiveProfileId(saved.id);
      notify(
        interpolate(t.app.toastProfileSaved, { name: saved.birth_data.name }),
        'success',
      );
    } catch (err) {
      notify(
        err instanceof Error ? err.message : t.app.toastProfileSaveErr,
        'error',
      );
    } finally {
      setIsSavingProfile(false);
    }
  };

  const handleDeleteProfile = async (id: string) => {
    try {
      await deleteProfile(id);
      setProfiles((prev) => prev.filter((p) => p.id !== id));
      if (activeProfileId === id) {
        setActiveProfileId(null);
      }
      notify(t.app.toastProfileDeleted, 'info');
    } catch (err) {
      notify(
        err instanceof Error ? err.message : t.app.toastProfileDeleteErr,
        'error',
      );
    }
  };

  const handleTabChange = (tab: AnalysisTab) => {
    setActiveTab(tab);
    if (tab === 'transits') {
      setRingMode('transit');
      if (!transitSnapshot) {
        void fetchTransitSnapshot();
      }
    } else if (tab === 'progressions') {
      setRingMode('progression');
      if (!progressionData) {
        void fetchProgression();
      }
    } else if (tab === 'synastry') {
      setRingMode('synastry');
      if (!synastryData) {
        void fetchSynastry();
      }
    } else if (tab === 'natal' || tab === 'stars_parts') {
      setRingMode('natal');
    }
  };

  const handleRingModeChange = (mode: RingMode) => {
    setRingMode(mode);
    if (mode === 'transit' && !transitSnapshot) {
      void fetchTransitSnapshot();
    } else if (mode === 'progression' && !progressionData) {
      void fetchProgression();
    } else if (mode === 'synastry' && !synastryData) {
      void fetchSynastry();
    }
  };

  const handleDesktopBrowserAction = async (action: BrowserControlAction) => {
    setIsBrowserActionBusy(true);
    try {
      const nextState = await controlDesktopBrowser({
        action,
        profile_name:
          action === 'capture_last_response'
            ? (natalChart?.input.name ?? birthData.name)
            : undefined,
        title:
          action === 'capture_last_response'
            ? `${natalChart?.input.name ?? birthData.name} — Gemini`
            : undefined,
        focus_mode: activeTab === 'synastry' ? 'synastry' : 'general',
        lang,
      });
      setDesktopState(nextState);
      if (action === 'capture_last_response') {
        await refreshSavedReadings();
        notify(t.geminiBridge.responseSavedToast, 'success');
      }
    } catch (err) {
      notify(
        err instanceof Error ? err.message : t.geminiBridge.responseSaveErr,
        'error',
      );
    } finally {
      setIsBrowserActionBusy(false);
    }
  };

  const handleExportPng = async () => {
    if (!natalChart) return;
    const base = sanitizeFilename(natalChart.input.name);
    const ok = await downloadChartAsPng(
      'astrologer-zodiac-svg',
      `${base}-${ringMode}.png`,
    );
    notify(ok ? t.app.toastPngOk : t.app.toastPngFail, ok ? 'success' : 'error');
  };

  const handleExportSvg = () => {
    if (!natalChart) return;
    const base = sanitizeFilename(natalChart.input.name);
    const ok = downloadChartAsSvg(
      'astrologer-zodiac-svg',
      `${base}-${ringMode}.svg`,
    );
    notify(ok ? t.app.toastSvgOk : t.app.toastSvgFail, ok ? 'success' : 'error');
  };

  const isDesktopMode = Boolean(
    desktopState?.desktop_mode || getWindowDesktopFlag(),
  );

  const tabItems: Array<{
    id: AnalysisTab;
    label: string;
    shortLabel: string;
    icon: typeof Compass;
  }> = [
    {
      id: 'natal',
      label: t.tabs.natal,
      shortLabel: t.tabs.natalShort,
      icon: Compass,
    },
    {
      id: 'transits',
      label: t.tabs.transits,
      shortLabel: t.tabs.transitsShort,
      icon: Orbit,
    },
    {
      id: 'progressions',
      label: t.tabs.progressions,
      shortLabel: t.tabs.progressionsShort,
      icon: Hourglass,
    },
    {
      id: 'synastry',
      label: t.tabs.synastry,
      shortLabel: t.tabs.synastryShort,
      icon: HeartHandshake,
    },
    {
      id: 'stars_parts',
      label: t.tabs.starsParts,
      shortLabel: t.tabs.starsPartsShort,
      icon: Star,
    },
    {
      id: 'ai_export',
      label: t.tabs.aiExport,
      shortLabel: t.tabs.aiExportShort,
      icon: Bot,
    },
  ];

  const outerPlanets =
    ringMode === 'transit'
      ? transitSnapshot?.transit_planets
      : ringMode === 'progression'
        ? progressionData?.progressed_planets
        : ringMode === 'synastry'
          ? synastryData?.person2_in_person1_houses
          : undefined;

  const innerLabel =
    ringMode === 'synastry' && natalChart ? natalChart.input.name : undefined;

  const outerLabel =
    ringMode === 'transit'
      ? t.wheel.outerTransitLabel
      : ringMode === 'progression'
        ? t.wheel.outerProgressionLabel
        : ringMode === 'synastry'
          ? (synastryData?.chart2.input.name ?? partnerData.name)
          : undefined;

  const activeAspects =
    ringMode === 'transit'
      ? transitSnapshot?.aspects_to_natal
      : ringMode === 'progression'
        ? progressionData?.aspects_to_natal
        : ringMode === 'synastry'
          ? synastryData?.inter_aspects
          : natalChart?.aspects;

  const isWheelBusy =
    isCalculatingNatal ||
    (ringMode === 'transit' && isLoadingTransit) ||
    (ringMode === 'progression' && isLoadingProgression) ||
    (ringMode === 'synastry' && isLoadingSynastry);

  return (
    <div className="app-shell">
      {/* Top Application Header */}
      <header className="top-header">
        <div className="header-left">
          <button
            type="button"
            className="btn-icon-ghost mobile-only"
            onClick={() => setIsMobileDrawerOpen(true)}
            aria-label={t.app.openBirthMenu}
          >
            <Menu size={20} />
          </button>

          <button
            type="button"
            className="btn-icon-ghost desktop-only"
            onClick={() => setIsDesktopSidebarOpen((v) => !v)}
            aria-label={
              isDesktopSidebarOpen
                ? t.app.collapseSidebar
                : t.app.expandSidebar
            }
            title={
              isDesktopSidebarOpen
                ? t.app.collapseSidebar
                : t.app.expandSidebar
            }
          >
            {isDesktopSidebarOpen ? (
              <ChevronLeft size={18} />
            ) : (
              <ChevronRight size={18} />
            )}
          </button>

          <AboutPopover onOpenFullAbout={() => setIsAboutOpen(true)} />
        </div>

        {/* Active Chart Summary Pill */}
        <div className="header-center">
          <button
            type="button"
            className="active-chart-pill"
            onClick={() => {
              if (window.innerWidth < 1080) {
                setIsMobileDrawerOpen(true);
              } else {
                setIsDesktopSidebarOpen(true);
              }
            }}
            title={t.app.editBirthTooltip}
          >
            <Sparkles size={14} className="icon-accent" />
            <span className="active-chart-name">
              {natalChart?.input.name ?? birthData.name}
            </span>
            <span className="active-chart-meta">
              {birthData.date} • {birthData.time} • {birthData.location_name}
            </span>
          </button>
        </div>

        <div className="header-right">
          {/* Standout Ask Gemini Button */}
          <button
            type="button"
            className="btn-ask-gemini"
            onClick={() => setIsAskModalOpen(true)}
          >
            <Sparkles size={15} />
            <span>{t.geminiBridge.askButton}</span>
          </button>

          {/* Desktop Mode Embedded Gemini Explorer Controls */}
          {isDesktopMode && (
            <div
              className="desktop-browser-bar"
              role="group"
              aria-label="Gemini Explorer"
            >
              <button
                type="button"
                className={`desktop-ctrl-btn ${
                  desktopState?.layout_mode === 'split' ? 'active' : ''
                }`}
                onClick={() => void handleDesktopBrowserAction('show_split')}
                disabled={isBrowserActionBusy}
                title={t.geminiBridge.desktopSplitBtn}
              >
                <Columns2 size={14} />
                <span className="desktop-ctrl-lbl">
                  {t.geminiBridge.desktopSplitBtn}
                </span>
              </button>
              <button
                type="button"
                className={`desktop-ctrl-btn ${
                  desktopState?.layout_mode === 'browser_full' ? 'active' : ''
                }`}
                onClick={() => void handleDesktopBrowserAction('show_full')}
                disabled={isBrowserActionBusy}
                title={t.geminiBridge.desktopFullBtn}
              >
                <Maximize2 size={14} />
                <span className="desktop-ctrl-lbl">
                  {t.geminiBridge.desktopFullBtn}
                </span>
              </button>
              <button
                type="button"
                className={`desktop-ctrl-btn ${
                  desktopState?.layout_mode === 'app_only' ? 'active' : ''
                }`}
                onClick={() => void handleDesktopBrowserAction('hide')}
                disabled={isBrowserActionBusy}
                title={t.geminiBridge.desktopHideBtn}
              >
                <EyeOff size={14} />
                <span className="desktop-ctrl-lbl">
                  {t.geminiBridge.desktopHideBtn}
                </span>
              </button>
              <button
                type="button"
                className="desktop-ctrl-btn desktop-ctrl-save"
                onClick={() =>
                  void handleDesktopBrowserAction('capture_last_response')
                }
                disabled={isBrowserActionBusy}
                title={t.geminiBridge.desktopSaveRespBtn}
              >
                <BookmarkCheck size={14} />
                <span className="desktop-ctrl-lbl">
                  {t.geminiBridge.desktopSaveRespBtn}
                </span>
              </button>
            </div>
          )}

          {/* TR | EN | FR Language Switcher Pill */}
          <div
            className="lang-switcher"
            role="group"
            aria-label={t.app.langSwitcherLabel}
          >
            {LANG_OPTIONS.map((opt) => (
              <button
                key={opt.code}
                type="button"
                className={`lang-pill ${lang === opt.code ? 'active' : ''}`}
                onClick={() => setLang(opt.code)}
                aria-pressed={lang === opt.code}
              >
                {opt.label}
              </button>
            ))}
          </div>

          <button
            type="button"
            className="btn-secondary btn-sm mobile-only"
            onClick={() => setIsMobileDrawerOpen(true)}
          >
            <SlidersHorizontal size={14} /> {t.app.selectChartBtn}
          </button>

          <button
            type="button"
            className="theme-toggle-btn"
            onClick={() => setTheme((prev) => (prev === 'dark' ? 'light' : 'dark'))}
            aria-label={
              theme === 'dark' ? t.app.switchToLight : t.app.switchToDark
            }
            title={theme === 'dark' ? t.app.switchToLight : t.app.switchToDark}
          >
            {theme === 'dark' ? <Sun size={16} /> : <Moon size={16} />}
            <span className="theme-label">
              {theme === 'dark' ? t.app.daylightMode : t.app.nightMode}
            </span>
          </button>
        </div>
      </header>

      {/* Mobile Drawer Backdrop */}
      {isMobileDrawerOpen && (
        <div
          className="mobile-drawer-backdrop"
          onClick={() => setIsMobileDrawerOpen(false)}
        />
      )}

      {/* Main 3-Column Adaptive Workspace */}
      <main
        className={`workspace-grid ${
          isDesktopSidebarOpen ? 'sidebar-open' : 'sidebar-collapsed'
        }`}
      >
        {/* Left Sidebar: [Form | Explorer] Mode Switcher */}
        <aside
          className={`birth-sidebar ${
            isMobileDrawerOpen ? 'mobile-drawer-open' : ''
          }`}
          aria-label={t.birthForm.sectionTitle}
        >
          <div className="sidebar-mode-switcher" role="tablist">
            <button
              type="button"
              role="tab"
              aria-selected={sidebarMode === 'form'}
              className={`sidebar-mode-btn ${
                sidebarMode === 'form' ? 'active' : ''
              }`}
              onClick={() => setSidebarMode('form')}
            >
              <Compass size={14} />
              <span>{t.sidebar.birthTab}</span>
            </button>
            <button
              type="button"
              role="tab"
              aria-selected={sidebarMode === 'explorer'}
              className={`sidebar-mode-btn ${
                sidebarMode === 'explorer' ? 'active' : ''
              }`}
              onClick={() => setSidebarMode('explorer')}
            >
              <FolderTree size={14} />
              <span>{t.sidebar.explorerTab}</span>
              <span className="sidebar-badge">
                {profiles.length + savedReadings.length}
              </span>
            </button>
          </div>

          {sidebarMode === 'form' ? (
            <BirthFormPanel
              birthData={birthData}
              onChange={(next) => setBirthData(next)}
              onCalculate={(override) => void runNatalCalculation(override)}
              isCalculating={isCalculatingNatal}
              profiles={profiles}
              activeProfileId={activeProfileId}
              onSelectProfile={handleSelectProfile}
              onSaveProfile={handleSaveProfile}
              onDeleteProfile={handleDeleteProfile}
              isSavingProfile={isSavingProfile}
              onCloseMobileDrawer={() => setIsMobileDrawerOpen(false)}
              onNotify={notify}
            />
          ) : (
            <ExplorerPanel
              currentBirthName={natalChart?.input.name ?? birthData.name}
              profiles={profiles}
              activeProfileId={activeProfileId}
              savedReadings={savedReadings}
              onRefreshReadings={refreshSavedReadings}
              onLoadAsPerson1={handleLoadExplorerPerson1}
              onLoadAsPerson2={handleLoadExplorerPerson2}
              onCloseMobileDrawer={() => setIsMobileDrawerOpen(false)}
              onNotify={notify}
            />
          )}

          <button
            type="button"
            className="studio-footer studio-footer-btn"
            onClick={() => setIsAboutOpen(true)}
            title={t.about.aboutBtn}
          >
            <div className="studio-footer-top">
              <span className="studio-footer-brand">Astrologer</span>
              <span className="studio-footer-sep">•</span>
              <span>Riffs &amp; Rivets</span>
            </div>
            <span className="studio-footer-motto">{t.about.mottoQuote}</span>
          </button>
        </aside>

        {/* Center Sticky Interactive Zodiac Wheel + Toolbar */}
        <section className="wheel-stage" aria-label={t.wheel.ringNatal}>
          <div className="wheel-card">
            {/* Ring Mode Selector Pills */}
            <div className="wheel-toolbar-top">
              <div
                className="ring-selector-group"
                role="tablist"
                aria-label={t.wheel.ringNatal}
              >
                <button
                  type="button"
                  role="tab"
                  aria-selected={ringMode === 'natal'}
                  className={`ring-pill ${ringMode === 'natal' ? 'active' : ''}`}
                  onClick={() => handleRingModeChange('natal')}
                >
                  {t.wheel.ringNatal}
                </button>
                <button
                  type="button"
                  role="tab"
                  aria-selected={ringMode === 'transit'}
                  className={`ring-pill ${
                    ringMode === 'transit' ? 'active' : ''
                  }`}
                  onClick={() => handleRingModeChange('transit')}
                >
                  {t.wheel.ringTransit}
                </button>
                <button
                  type="button"
                  role="tab"
                  aria-selected={ringMode === 'progression'}
                  className={`ring-pill ${
                    ringMode === 'progression' ? 'active' : ''
                  }`}
                  onClick={() => handleRingModeChange('progression')}
                >
                  {t.wheel.ringProgression}
                </button>
                <button
                  type="button"
                  role="tab"
                  aria-selected={ringMode === 'synastry'}
                  className={`ring-pill ${
                    ringMode === 'synastry' ? 'active' : ''
                  }`}
                  onClick={() => handleRingModeChange('synastry')}
                >
                  {t.wheel.ringSynastry}
                </button>
              </div>
            </div>

            {/* Wheel Canvas Area */}
            <div className="wheel-canvas-wrap">
              {natalError ? (
                <div className="wheel-error-box">
                  <p>{natalError}</p>
                  <button
                    type="button"
                    className="btn-primary btn-sm"
                    onClick={() => void runNatalCalculation()}
                  >
                    {t.app.retry}
                  </button>
                </div>
              ) : !natalChart ? (
                <div className="wheel-loading-box">
                  <Loader2 size={28} className="spin icon-accent" />
                  <span>{t.app.calculatingNatal}</span>
                </div>
              ) : (
                <>
                  {isWheelBusy && (
                    <div className="wheel-overlay-spinner">
                      <Loader2 size={16} className="spin" />
                      <span>{t.app.updating}</span>
                    </div>
                  )}
                  <ZodiacWheel
                    natal={natalChart}
                    outerPlanets={outerPlanets}
                    innerLabel={innerLabel}
                    outerLabel={outerLabel}
                    activeAspects={activeAspects}
                    theme={theme}
                    lang={lang}
                    selectedPlanetId={selectedPlanetId}
                    onSelectPlanet={setSelectedPlanetId}
                    showMinorAspects={showMinorAspects}
                  />
                </>
              )}
            </div>

            {/* Wheel Footer Controls: Minor Aspects + PNG/SVG Export */}
            <div className="wheel-toolbar-bottom">
              <label className="checkbox-inline">
                <input
                  type="checkbox"
                  checked={showMinorAspects}
                  onChange={(e) => setShowMinorAspects(e.target.checked)}
                />
                <span>{t.wheel.showMinorAspects}</span>
              </label>

              <div className="wheel-export-btns">
                <button
                  type="button"
                  className="btn-secondary btn-sm"
                  onClick={() => void handleExportPng()}
                  disabled={!natalChart}
                  title={t.wheel.downloadPngTitle}
                >
                  <ImageIcon size={14} /> {t.wheel.downloadPng}
                </button>
                <button
                  type="button"
                  className="btn-secondary btn-sm"
                  onClick={handleExportSvg}
                  disabled={!natalChart}
                  title={t.wheel.downloadSvgTitle}
                >
                  <Download size={14} /> {t.wheel.downloadSvg}
                </button>
              </div>
            </div>
          </div>
        </section>

        {/* Right Scrollable Tabbed Analysis Workspace */}
        <section className="analysis-workspace" aria-label={t.tabs.natal}>
          {/* Desktop & Tablet Top Segmented Tabs + Contextual Ask Gemini */}
          <div className="analysis-tabs-header">
            <nav className="analysis-tabs" aria-label={t.tabs.natal}>
              {tabItems.map((tab) => {
                const Icon = tab.icon;
                const active = activeTab === tab.id;
                return (
                  <button
                    key={tab.id}
                    type="button"
                    className={`analysis-tab-btn ${active ? 'active' : ''}`}
                    onClick={() => handleTabChange(tab.id)}
                  >
                    <Icon size={15} />
                    <span>{tab.label}</span>
                  </button>
                );
              })}
              <button
                type="button"
                className="btn-ask-gemini-ctx"
                onClick={() => setIsAskModalOpen(true)}
                title={t.geminiBridge.askButton}
              >
                <Sparkles size={14} />
                <span>{t.geminiBridge.askButton}</span>
              </button>
            </nav>
          </div>

          {/* Active Tab Content */}
          <div className="analysis-content">
            {!natalChart ? (
              <div className="loading-card">
                {natalError ? (
                  <span>{natalError}</span>
                ) : (
                  <>
                    <Loader2 size={20} className="spin" />
                    <span>{t.app.preparingData}</span>
                  </>
                )}
              </div>
            ) : activeTab === 'natal' ? (
              <NatalPanel
                chart={natalChart}
                selectedPlanetId={selectedPlanetId}
                onSelectPlanet={setSelectedPlanetId}
              />
            ) : activeTab === 'transits' ? (
              <TransitsPanel
                birthData={natalChart.input}
                snapshotParams={transitParams}
                onChangeSnapshotParams={setTransitParams}
                snapshotData={transitSnapshot}
                isLoadingSnapshot={isLoadingTransit}
                snapshotError={transitError}
                onRefreshSnapshot={(override) =>
                  void fetchTransitSnapshot(natalChart.input, override)
                }
                onSelectPlanet={setSelectedPlanetId}
              />
            ) : activeTab === 'progressions' ? (
              <ProgressionsPanel
                targetDate={progressionDate}
                onChangeTargetDate={setProgressionDate}
                progressionData={progressionData}
                isLoading={isLoadingProgression}
                error={progressionError}
                onRefresh={(dateOverride) =>
                  void fetchProgression(natalChart.input, dateOverride)
                }
                onSelectPlanet={setSelectedPlanetId}
              />
            ) : activeTab === 'synastry' ? (
              <SynastryPanel
                person1Name={natalChart.input.name}
                partnerData={partnerData}
                onChangePartner={(next) => setPartnerData(next)}
                synastryParams={synastryParams}
                onChangeSynastryParams={setSynastryParams}
                synastryData={synastryData}
                isLoading={isLoadingSynastry}
                error={synastryError}
                onRefresh={(partnerOverride, paramsOverride) =>
                  void fetchSynastry(
                    natalChart.input,
                    partnerOverride,
                    paramsOverride,
                  )
                }
                profiles={profiles}
                selectedPlanetId={selectedPlanetId}
                onSelectPlanet={setSelectedPlanetId}
                onNotify={notify}
              />
            ) : activeTab === 'stars_parts' ? (
              <StarsAndPartsPanel
                chart={natalChart}
                selectedPlanetId={selectedPlanetId}
                onSelectPlanet={setSelectedPlanetId}
              />
            ) : (
              <AiExportPanel
                birthData={natalChart.input}
                partnerData={partnerData}
                activeTransitDate={transitParams.transit_date}
                activeProgressionDate={progressionDate}
                isDesktopMode={isDesktopMode}
                onDispatched={refreshDesktopState}
                onCapturedResponse={refreshSavedReadings}
                onNotify={notify}
              />
            )}
          </div>
        </section>
      </main>

      {/* Android / Mobile Thumb-Friendly Bottom Navigation */}
      <nav className="mobile-bottom-nav" aria-label={t.tabs.natal}>
        {tabItems.map((tab) => {
          const Icon = tab.icon;
          const active = activeTab === tab.id;
          return (
            <button
              key={tab.id}
              type="button"
              className={`mobile-nav-item ${active ? 'active' : ''}`}
              onClick={() => handleTabChange(tab.id)}
            >
              <Icon size={17} />
              <span>{tab.shortLabel}</span>
            </button>
          );
        })}
      </nav>

      {/* Ask Gemini Quick Bridge Modal */}
      <AskGeminiModal
        isOpen={isAskModalOpen}
        onClose={() => setIsAskModalOpen(false)}
        activeTab={activeTab}
        birthData={natalChart?.input ?? birthData}
        partnerData={partnerData}
        activeTransitDate={transitParams.transit_date}
        activeProgressionDate={progressionDate}
        onDispatched={refreshDesktopState}
        onNotify={notify}
      />

      {/* About Studio & App Modal */}
      <AboutModal
        isOpen={isAboutOpen}
        onClose={() => setIsAboutOpen(false)}
      />

      {/* Toast Notification */}
      {toast && (
        <div className={`toast-banner toast-${toast.kind}`} role="status">
          <span>{toast.message}</span>
        </div>
      )}
    </div>
  );
}

export function App() {
  return (
    <LanguageProvider>
      <AppContent />
    </LanguageProvider>
  );
}

export default App;
