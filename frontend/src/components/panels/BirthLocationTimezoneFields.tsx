import { useEffect, useId, useRef, useState } from 'react';
import {
  Calendar,
  CheckCircle2,
  Clock,
  Globe,
  Loader2,
  Lock,
  MapPin,
  Moon,
  Search,
  Sparkles,
  Sun,
  Unlock,
  User,
} from 'lucide-react';
import {
  previewBirthChart,
  resolveTimezone,
  searchCities,
} from '../../api/client';
import { useLanguage } from '../../i18n/useLanguage';
import type {
  BirthDataInput,
  CityMatch,
  QuickPreviewResponse,
  TimezoneResolutionResponse,
} from '../../types/astrology';
import { formatUtcOffset } from './astroTooltips';

const ISO_DATE_RE = /^\d{4}-\d{2}-\d{2}$/;
const HH_MM_RE = /^\d{2}:\d{2}$/;

export interface BirthLocationTimezoneFieldsProps {
  birthData: BirthDataInput;
  onChange: (next: BirthDataInput) => void;
  compact?: boolean;
}

function formatCoord(value: number, posLabel: string, negLabel: string): string {
  const dir = value >= 0 ? posLabel : negLabel;
  return `${Math.abs(value).toFixed(2)}° ${dir}`;
}

export function BirthLocationTimezoneFields({
  birthData,
  onChange,
  compact = false,
}: BirthLocationTimezoneFieldsProps) {
  const { lang, t } = useLanguage();
  const uid = useId();

  const [prevLocationName, setPrevLocationName] = useState(birthData.location_name);
  const [cityQuery, setCityQuery] = useState(birthData.location_name);
  const [cityResults, setCityResults] = useState<CityMatch[]>([]);
  const [isSearchingCity, setIsSearchingCity] = useState(false);
  const [showCityDropdown, setShowCityDropdown] = useState(false);
  const [citySearchError, setCitySearchError] = useState<string | null>(null);

  const [tzInfo, setTzInfo] = useState<TimezoneResolutionResponse | null>(null);
  const [tzLoading, setTzLoading] = useState(false);
  const [tzError, setTzError] = useState<string | null>(null);
  const [showAdvancedCoords, setShowAdvancedCoords] = useState(false);

  const [preview, setPreview] = useState<QuickPreviewResponse | null>(null);
  const [previewLoading, setPreviewLoading] = useState(false);

  const cityWrapperRef = useRef<HTMLDivElement>(null);
  const citySearchTimerRef = useRef<number | null>(null);
  const citySearchAbortRef = useRef<AbortController | null>(null);

  const isManualOverride =
    birthData.manual_utc_offset_hours !== null &&
    birthData.manual_utc_offset_hours !== undefined;

  // Sync city input when birthData.location_name changes externally (profile load / .as import)
  if (birthData.location_name !== prevLocationName) {
    setPrevLocationName(birthData.location_name);
    setCityQuery(birthData.location_name);
    setShowCityDropdown(false);
  }

  // Close city dropdown on outside click
  useEffect(() => {
    const handleClickOutside = (event: MouseEvent) => {
      if (
        cityWrapperRef.current &&
        !cityWrapperRef.current.contains(event.target as Node)
      ) {
        setShowCityDropdown(false);
      }
    };
    document.addEventListener('mousedown', handleClickOutside);
    return () => document.removeEventListener('mousedown', handleClickOutside);
  }, []);

  // Cleanup pending debounced city search on unmount
  useEffect(() => {
    return () => {
      if (citySearchTimerRef.current !== null) {
        window.clearTimeout(citySearchTimerRef.current);
      }
      citySearchAbortRef.current?.abort();
    };
  }, []);

  // Automatic Historical Timezone & DST Resolution
  useEffect(() => {
    if (
      isManualOverride ||
      !birthData.timezone ||
      !birthData.date ||
      !birthData.time
    ) {
      return;
    }

    const controller = new AbortController();
    const timer = window.setTimeout(async () => {
      setTzLoading(true);
      setTzError(null);
      try {
        const res = await resolveTimezone(
          {
            date: birthData.date,
            time: birthData.time,
            timezone: birthData.timezone!,
            lang,
          },
          controller.signal,
        );
        setTzInfo(res);
      } catch (err) {
        if (err instanceof DOMException && err.name === 'AbortError') return;
        setTzError(
          err instanceof Error ? err.message : t.birthForm.tzErrorFallback,
        );
      } finally {
        setTzLoading(false);
      }
    }, 150);

    return () => {
      window.clearTimeout(timer);
      controller.abort();
    };
  }, [
    birthData.date,
    birthData.time,
    birthData.timezone,
    isManualOverride,
    lang,
    t.birthForm.tzErrorFallback,
  ]);

  // Real-Time Big-Three Quick Preview (ASC / Sun / Moon)
  useEffect(() => {
    if (!ISO_DATE_RE.test(birthData.date) || !HH_MM_RE.test(birthData.time)) {
      return;
    }

    const controller = new AbortController();
    const timer = window.setTimeout(async () => {
      setPreviewLoading(true);
      try {
        const res = await previewBirthChart(
          {
            ...birthData,
            lang,
          },
          controller.signal,
        );
        setPreview(res);
      } catch (err) {
        if (err instanceof DOMException && err.name === 'AbortError') return;
        // Keep previous preview quietly if transient input is invalid
      } finally {
        setPreviewLoading(false);
      }
    }, 120);

    return () => {
      window.clearTimeout(timer);
      controller.abort();
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [
    birthData.date,
    birthData.time,
    birthData.latitude,
    birthData.longitude,
    birthData.timezone,
    birthData.manual_utc_offset_hours,
    birthData.manual_std_offset_hours,
    birthData.manual_dst_hours,
    birthData.house_system,
    birthData.true_node,
    lang,
  ]);

  const handleCityInputChange = (nextVal: string) => {
    setCityQuery(nextVal);
    if (citySearchTimerRef.current !== null) {
      window.clearTimeout(citySearchTimerRef.current);
      citySearchTimerRef.current = null;
    }
    citySearchAbortRef.current?.abort();
    citySearchAbortRef.current = null;

    const trimmed = nextVal.trim();
    if (trimmed.length < 2) {
      setCityResults([]);
      setShowCityDropdown(false);
      setCitySearchError(null);
      setIsSearchingCity(false);
      return;
    }

    setShowCityDropdown(true);
    const controller = new AbortController();
    citySearchAbortRef.current = controller;

    citySearchTimerRef.current = window.setTimeout(async () => {
      setIsSearchingCity(true);
      setCitySearchError(null);
      try {
        const matches = await searchCities(trimmed, 20, lang, controller.signal);
        setCityResults(matches);
        setShowCityDropdown(true);
      } catch (err) {
        if (err instanceof DOMException && err.name === 'AbortError') return;
        setCitySearchError(
          err instanceof Error ? err.message : t.birthForm.citySearchError,
        );
      } finally {
        setIsSearchingCity(false);
      }
    }, 200);
  };

  const handleSelectCity = (city: CityMatch) => {
    if (citySearchTimerRef.current !== null) {
      window.clearTimeout(citySearchTimerRef.current);
      citySearchTimerRef.current = null;
    }
    citySearchAbortRef.current?.abort();
    setPrevLocationName(city.display_name);
    setCityQuery(city.display_name);
    setShowCityDropdown(false);
    setCityResults([]);
    setIsSearchingCity(false);
    onChange({
      ...birthData,
      location_name: city.display_name,
      latitude: city.latitude,
      longitude: city.longitude,
      timezone: city.timezone,
      manual_utc_offset_hours: null,
      manual_std_offset_hours: null,
      manual_dst_hours: null,
    });
  };

  const handleToggleManualOverride = (enabled: boolean) => {
    if (enabled) {
      const baseOffset = tzInfo ? tzInfo.utc_offset_hours : 3;
      const baseStd = tzInfo ? tzInfo.std_offset_hours : baseOffset;
      const baseDst = tzInfo ? tzInfo.dst_offset_hours : 0;
      onChange({
        ...birthData,
        manual_utc_offset_hours: baseOffset,
        manual_std_offset_hours: baseStd,
        manual_dst_hours: baseDst,
      });
    } else {
      onChange({
        ...birthData,
        manual_utc_offset_hours: null,
        manual_std_offset_hours: null,
        manual_dst_hours: null,
      });
    }
  };

  const handleManualOffsetChange = (valStr: string) => {
    const parsed = Number(valStr);
    if (Number.isNaN(parsed)) return;
    const dst = birthData.manual_dst_hours ?? 0;
    onChange({
      ...birthData,
      manual_utc_offset_hours: parsed,
      manual_std_offset_hours: parsed - dst,
      manual_dst_hours: dst,
    });
  };

  const handleManualDstToggle = (dstActive: boolean) => {
    const currentTotal = birthData.manual_utc_offset_hours ?? 0;
    const prevDst = birthData.manual_dst_hours ?? 0;
    const std = birthData.manual_std_offset_hours ?? currentTotal - prevDst;
    const nextDst = dstActive ? 1 : 0;
    onChange({
      ...birthData,
      manual_std_offset_hours: std,
      manual_dst_hours: nextDst,
      manual_utc_offset_hours: std + nextDst,
    });
  };

  const hourSuffix = lang === 'tr' ? 's' : 'h';

  return (
    <>
      <div className={compact ? 'partner-top-grid' : 'birth-fields-stack'}>
        <div className="form-field">
          <label htmlFor={`${uid}-name`} className="form-label">
            <User size={14} /> {t.birthForm.nameLabel}
          </label>
          <input
            id={`${uid}-name`}
            type="text"
            className="input-control"
            value={birthData.name}
            onChange={(e) => onChange({ ...birthData, name: e.target.value })}
            placeholder={t.birthForm.namePlaceholder}
            required
          />
        </div>

        <div className="form-grid-2">
          <div className="form-field">
            <label htmlFor={`${uid}-date`} className="form-label">
              <Calendar size={14} /> {t.birthForm.dateLabel}
            </label>
            <input
              id={`${uid}-date`}
              type="date"
              className="input-control"
              value={birthData.date}
              onChange={(e) => onChange({ ...birthData, date: e.target.value })}
              required
            />
          </div>
          <div className="form-field">
            <label htmlFor={`${uid}-time`} className="form-label">
              <Clock size={14} /> {t.birthForm.timeLabel}
            </label>
            <input
              id={`${uid}-time`}
              type="time"
              className="input-control"
              value={birthData.time}
              onChange={(e) => onChange({ ...birthData, time: e.target.value })}
              required
            />
          </div>
        </div>
      </div>

      {/* Smart Offline City Search */}
      <div className="form-field" ref={cityWrapperRef}>
        <label htmlFor={`${uid}-city`} className="form-label">
          <MapPin size={14} /> {t.birthForm.locationLabel}
        </label>
        <div className="autocomplete-wrap">
          <div className="input-with-icon">
            <Search size={15} className="input-leading-icon" />
            <input
              id={`${uid}-city`}
              type="text"
              className="input-control input-with-leading"
              value={cityQuery}
              onChange={(e) => handleCityInputChange(e.target.value)}
              onFocus={() => {
                if (cityResults.length > 0) setShowCityDropdown(true);
              }}
              placeholder={t.birthForm.locationPlaceholder}
              autoComplete="off"
            />
            {isSearchingCity && (
              <Loader2 size={15} className="input-trailing-icon spin" />
            )}
          </div>

          {showCityDropdown && (
            <div className="autocomplete-dropdown" role="listbox">
              {citySearchError ? (
                <div className="autocomplete-empty error-text">
                  {citySearchError}
                </div>
              ) : cityResults.length === 0 ? (
                <div className="autocomplete-empty">
                  {isSearchingCity
                    ? t.birthForm.searchingCities
                    : t.birthForm.noCitiesFound}
                </div>
              ) : (
                cityResults.map((city, idx) => (
                  <button
                    key={`${city.name}-${city.latitude}-${city.longitude}-${idx}`}
                    type="button"
                    className="autocomplete-item"
                    onClick={() => handleSelectCity(city)}
                  >
                    <div className="autocomplete-item-main">
                      <span className="city-name">{city.display_name}</span>
                      <span className="city-tz">{city.timezone}</span>
                    </div>
                    <div className="autocomplete-item-sub">
                      <span>{city.country_name}</span>
                      <span>
                        {formatCoord(
                          city.latitude,
                          t.birthForm.northDir,
                          t.birthForm.southDir,
                        )}{' '}
                        •{' '}
                        {formatCoord(
                          city.longitude,
                          t.birthForm.eastDir,
                          t.birthForm.westDir,
                        )}
                      </span>
                    </div>
                  </button>
                ))
              )}
            </div>
          )}
        </div>

        <div className="coord-summary-row">
          <span className="coord-pill">
            <Globe size={12} />{' '}
            {formatCoord(
              birthData.latitude,
              t.birthForm.northDir,
              t.birthForm.southDir,
            )}
            ,{' '}
            {formatCoord(
              birthData.longitude,
              t.birthForm.eastDir,
              t.birthForm.westDir,
            )}
          </span>
          <button
            type="button"
            className="link-btn"
            onClick={() => setShowAdvancedCoords((v) => !v)}
          >
            {showAdvancedCoords
              ? t.birthForm.hideCoords
              : t.birthForm.editCoords}
          </button>
        </div>

        {showAdvancedCoords && (
          <div className="advanced-coords-box">
            <div className="form-grid-2">
              <div className="form-field">
                <label htmlFor={`${uid}-lat`} className="form-label-sm">
                  {t.birthForm.latLabel}
                </label>
                <input
                  id={`${uid}-lat`}
                  type="number"
                  step="0.0001"
                  className="input-control input-sm"
                  value={birthData.latitude}
                  onChange={(e) =>
                    onChange({
                      ...birthData,
                      latitude: Number(e.target.value) || 0,
                    })
                  }
                />
              </div>
              <div className="form-field">
                <label htmlFor={`${uid}-lon`} className="form-label-sm">
                  {t.birthForm.lonLabel}
                </label>
                <input
                  id={`${uid}-lon`}
                  type="number"
                  step="0.0001"
                  className="input-control input-sm"
                  value={birthData.longitude}
                  onChange={(e) =>
                    onChange({
                      ...birthData,
                      longitude: Number(e.target.value) || 0,
                    })
                  }
                />
              </div>
            </div>
            <div className="form-field">
              <label htmlFor={`${uid}-tz`} className="form-label-sm">
                {t.birthForm.ianaTzLabel}
              </label>
              <input
                id={`${uid}-tz`}
                type="text"
                className="input-control input-sm"
                value={birthData.timezone || ''}
                onChange={(e) =>
                  onChange({
                    ...birthData,
                    timezone: e.target.value || null,
                  })
                }
                placeholder="Europe/Istanbul"
              />
            </div>
          </div>
        )}
      </div>

      {/* Historical Timezone & DST Verification Badge + Manual Override */}
      <div className="tz-card">
        {isManualOverride ? (
          <div className="tz-badge tz-badge-manual">
            <div className="tz-badge-top">
              <span className="tz-badge-title">
                <Lock size={14} /> {t.birthForm.tzManualLocked} •{' '}
                {formatUtcOffset(birthData.manual_utc_offset_hours ?? 0)}
              </span>
              <button
                type="button"
                className="btn-xs-outline"
                onClick={() => handleToggleManualOverride(false)}
              >
                {t.birthForm.tzResetAuto}
              </button>
            </div>
            <p className="tz-badge-sub">{t.birthForm.tzManualSub}</p>
          </div>
        ) : tzLoading ? (
          <div className="tz-badge tz-badge-neutral">
            <Loader2 size={14} className="spin" />
            <span>{t.birthForm.tzChecking}</span>
          </div>
        ) : tzError ? (
          <div className="tz-badge tz-badge-warn">
            <span>{tzError}</span>
          </div>
        ) : tzInfo ? (
          <div
            className={`tz-badge ${
              tzInfo.is_dst ? 'tz-badge-dst' : 'tz-badge-ok'
            }`}
          >
            <div className="tz-badge-top">
              <span className="tz-badge-title">
                {tzInfo.is_dst ? (
                  <>
                    <Sun size={14} /> {t.birthForm.tzDstActive} (+
                    {tzInfo.dst_offset_hours}
                    {hourSuffix}) • {t.birthForm.tzTotal}{' '}
                    {tzInfo.formatted_offset}
                  </>
                ) : (
                  <>
                    <CheckCircle2 size={14} /> {tzInfo.formatted_offset} (
                    {t.birthForm.tzNoDst})
                  </>
                )}
              </span>
            </div>
            <p className="tz-badge-sub">
              {tzInfo.summary_tr} ({tzInfo.timezone})
            </p>
          </div>
        ) : (
          <div className="tz-badge tz-badge-neutral">
            <span>{t.birthForm.tzPromptSelect}</span>
          </div>
        )}

        <div className="manual-override-row">
          <label className="switch-label">
            <input
              type="checkbox"
              checked={isManualOverride}
              onChange={(e) => handleToggleManualOverride(e.target.checked)}
            />
            <span className="switch-text">
              {isManualOverride ? <Lock size={13} /> : <Unlock size={13} />}
              {t.birthForm.tzLockToggle}
            </span>
          </label>
        </div>

        {isManualOverride && (
          <div className="manual-override-controls">
            <div className="form-field">
              <label htmlFor={`${uid}-manual-utc`} className="form-label-sm">
                {t.birthForm.manualUtcLabel}
              </label>
              <input
                id={`${uid}-manual-utc`}
                type="number"
                step="0.5"
                min="-12"
                max="14"
                className="input-control input-sm"
                value={birthData.manual_utc_offset_hours ?? 0}
                onChange={(e) => handleManualOffsetChange(e.target.value)}
              />
            </div>
            <label className="checkbox-inline">
              <input
                type="checkbox"
                checked={(birthData.manual_dst_hours ?? 0) > 0}
                onChange={(e) => handleManualDstToggle(e.target.checked)}
              />
              <span>{t.birthForm.manualDstMark}</span>
            </label>
          </div>
        )}
      </div>

      {/* Live Big-Three Quick Preview Guide (ASC / Sun / Moon) */}
      {preview && (
        <div
          className={`live-guide-card ${previewLoading ? 'is-updating' : ''}`}
          aria-live="polite"
        >
          <div className="live-guide-header">
            <span className="live-guide-title">
              <Sparkles size={13} className="icon-accent" />
              {t.birthForm.liveGuideTitle}
            </span>
            <div className="live-guide-meta">
              {previewLoading && (
                <span
                  className="live-updating-dot"
                  title={t.birthForm.liveUpdating}
                  aria-label={t.birthForm.liveUpdating}
                />
              )}
              <span
                className={`live-sect-chip ${
                  preview.is_day_chart ? 'day' : 'night'
                }`}
              >
                {preview.is_day_chart ? <Sun size={11} /> : <Moon size={11} />}
                {preview.sect_tr}
              </span>
            </div>
          </div>

          <div className="live-guide-grid">
            <div className="live-guide-badge">
              <span className="live-badge-label">↑ {t.birthForm.liveAsc}</span>
              <div
                key={`asc-${preview.ascendant.sign_id}-${preview.ascendant.formatted_deg}`}
                className="live-badge-value live-shift-anim"
              >
                <span className="live-sign-glyph">
                  {preview.ascendant.sign_symbol}
                </span>
                <span className="live-sign-name">
                  {preview.ascendant.sign_tr}
                </span>
              </div>
              <span className="live-badge-sub">
                {preview.ascendant.formatted_deg}
              </span>
            </div>

            <div className="live-guide-badge">
              <span className="live-badge-label">☉ {t.birthForm.liveSun}</span>
              <div
                key={`sun-${preview.sun.sign_id}-${preview.sun.formatted_deg}`}
                className="live-badge-value live-shift-anim"
              >
                <span className="live-sign-glyph">
                  {preview.sun.sign_symbol}
                </span>
                <span className="live-sign-name">{preview.sun.sign_tr}</span>
              </div>
              <span className="live-badge-sub">
                {preview.sun.formatted_deg} • {t.birthForm.liveHousePrefix}
                {preview.sun.house}
              </span>
            </div>

            <div className="live-guide-badge">
              <span className="live-badge-label">☽ {t.birthForm.liveMoon}</span>
              <div
                key={`moon-${preview.moon.sign_id}-${preview.moon.formatted_deg}`}
                className="live-badge-value live-shift-anim"
              >
                <span className="live-sign-glyph">
                  {preview.moon.sign_symbol}
                </span>
                <span className="live-sign-name">{preview.moon.sign_tr}</span>
              </div>
              <span className="live-badge-sub">
                {preview.moon.formatted_deg} • {t.birthForm.liveHousePrefix}
                {preview.moon.house}
              </span>
            </div>
          </div>
        </div>
      )}
    </>
  );
}
