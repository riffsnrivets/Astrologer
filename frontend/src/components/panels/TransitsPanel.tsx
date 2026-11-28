import { useState } from 'react';
import {
  CalendarRange,
  Clock,
  Crosshair,
  Loader2,
  Orbit,
  RefreshCw,
  Sparkles,
  Target,
} from 'lucide-react';
import { scanTransits } from '../../api/client';
import { useLanguage } from '../../i18n/useLanguage';
import type {
  BirthDataInput,
  TransitScanResponse,
  TransitSnapshotResponse,
} from '../../types/astrology';
import {
  addMonthsToIsoDate,
  formatLocalNowTime,
  formatLocalToday,
  formatUtcOffset,
  getAspectTooltip,
  getBrowserUtcOffsetHours,
  getHouseTooltip,
} from './astroTooltips';
import { WhatItMeansCard } from './WhatItMeansCard';
import {
  buildTransitScanSummary,
  buildTransitSnapshotSummary,
} from './humanSummary';

export interface TransitSnapshotParams {
  transit_date: string;
  transit_time: string;
  transit_utc_offset_hours: number;
  orb_mode: 'tight_1deg' | 'standard' | 'custom';
  slow_planets_only: boolean;
}

export interface TransitsPanelProps {
  birthData: BirthDataInput;
  snapshotParams: TransitSnapshotParams;
  onChangeSnapshotParams: (next: TransitSnapshotParams) => void;
  snapshotData: TransitSnapshotResponse | null;
  isLoadingSnapshot: boolean;
  snapshotError: string | null;
  onRefreshSnapshot: (override?: TransitSnapshotParams) => void;
  onSelectPlanet?: (planetId: string | null) => void;
}

export function TransitsPanel({
  birthData,
  snapshotParams,
  onChangeSnapshotParams,
  snapshotData,
  isLoadingSnapshot,
  snapshotError,
  onRefreshSnapshot,
  onSelectPlanet,
}: TransitsPanelProps) {
  const { lang, t } = useLanguage();
  const [subMode, setSubMode] = useState<'snapshot' | 'scan'>('snapshot');

  // Mode B: Date-range exact hit scanner state
  const [scanStart, setScanStart] = useState<string>(() => formatLocalToday());
  const [scanEnd, setScanEnd] = useState<string>(() =>
    addMonthsToIsoDate(formatLocalToday(), 3),
  );
  const [scanSlowOnly, setScanSlowOnly] = useState(true);
  const [scanMajorOnly, setScanMajorOnly] = useState(true);
  const [scanResult, setScanResult] = useState<TransitScanResponse | null>(null);
  const [isScanning, setIsScanning] = useState(false);
  const [scanError, setScanError] = useState<string | null>(null);

  const handleSetNow = () => {
    const next: TransitSnapshotParams = {
      ...snapshotParams,
      transit_date: formatLocalToday(),
      transit_time: formatLocalNowTime(),
      transit_utc_offset_hours: getBrowserUtcOffsetHours(),
    };
    onChangeSnapshotParams(next);
    onRefreshSnapshot(next);
  };

  const handleOrbModeSwitch = (mode: 'tight_1deg' | 'standard') => {
    const next: TransitSnapshotParams = {
      ...snapshotParams,
      orb_mode: mode,
    };
    onChangeSnapshotParams(next);
    onRefreshSnapshot(next);
  };

  const handleSlowToggle = (slowOnly: boolean) => {
    const next: TransitSnapshotParams = {
      ...snapshotParams,
      slow_planets_only: slowOnly,
    };
    onChangeSnapshotParams(next);
    onRefreshSnapshot(next);
  };

  const runTransitScan = async (startOverride?: string, endOverride?: string) => {
    const start_date = startOverride ?? scanStart;
    const end_date = endOverride ?? scanEnd;
    setIsScanning(true);
    setScanError(null);
    try {
      const res = await scanTransits({
        natal: { ...birthData, lang },
        start_date,
        end_date,
        display_utc_offset_hours: snapshotParams.transit_utc_offset_hours,
        slow_planets_only: scanSlowOnly,
        major_aspects_only: scanMajorOnly,
        lang,
      });
      setScanResult(res);
    } catch (err) {
      setScanError(
        err instanceof Error ? err.message : t.transits.scanErrorFallback,
      );
    } finally {
      setIsScanning(false);
    }
  };

  const handleQuickRange = (months: number) => {
    const today = formatLocalToday();
    const end = addMonthsToIsoDate(today, months);
    setScanStart(today);
    setScanEnd(end);
    void runTransitScan(today, end);
  };

  const formatNatalHouseBadge = (house: number) =>
    lang === 'tr'
      ? `${house}. ${t.transits.natalHouseSuffix}`
      : `${t.transits.natalHouseSuffix} ${house}`;

  const getNatureLabel = (nature: 'hard' | 'soft' | 'neutral') => {
    if (nature === 'soft') return t.natal.natureSoft;
    if (nature === 'hard') return t.natal.natureHard;
    return t.natal.natureNeutral;
  };

  return (
    <div className="panel-stack">
      {/* Sub-mode switch */}
      <div className="submode-bar" role="tablist" aria-label={t.tabs.transits}>
        <button
          type="button"
          role="tab"
          aria-selected={subMode === 'snapshot'}
          className={`submode-pill ${subMode === 'snapshot' ? 'active' : ''}`}
          onClick={() => setSubMode('snapshot')}
        >
          <Orbit size={15} /> {t.transits.modeSnapshot}
        </button>
        <button
          type="button"
          role="tab"
          aria-selected={subMode === 'scan'}
          className={`submode-pill ${subMode === 'scan' ? 'active' : ''}`}
          onClick={() => setSubMode('scan')}
        >
          <CalendarRange size={15} /> {t.transits.modeScan}
        </button>
      </div>

      {subMode === 'snapshot' ? (
        <>
          {/* Mode A Controls */}
          <section className="card-surface">
            <div className="card-header-row wrap-gap">
              <div>
                <h3>{t.transits.snapshotTitle}</h3>
                <p className="card-subtitle">{t.transits.snapshotSub}</p>
              </div>
              <button
                type="button"
                className="btn-accent-soft btn-sm"
                onClick={handleSetNow}
              >
                <Clock size={14} /> {t.transits.nowBtn}
              </button>
            </div>

            <div className="transit-controls-grid">
              <div className="form-field">
                <label htmlFor="transit-date" className="form-label-sm">
                  {t.transits.dateLabel}
                </label>
                <input
                  id="transit-date"
                  type="date"
                  className="input-control input-sm"
                  value={snapshotParams.transit_date}
                  onChange={(e) =>
                    onChangeSnapshotParams({
                      ...snapshotParams,
                      transit_date: e.target.value,
                    })
                  }
                />
              </div>

              <div className="form-field">
                <label htmlFor="transit-time" className="form-label-sm">
                  {t.transits.timeLabel}
                </label>
                <input
                  id="transit-time"
                  type="time"
                  className="input-control input-sm"
                  value={snapshotParams.transit_time}
                  onChange={(e) =>
                    onChangeSnapshotParams({
                      ...snapshotParams,
                      transit_time: e.target.value,
                    })
                  }
                />
              </div>

              <div className="form-field">
                <label htmlFor="transit-utc" className="form-label-sm">
                  {t.transits.utcOffsetLabel}
                </label>
                <input
                  id="transit-utc"
                  type="number"
                  step="0.5"
                  min="-12"
                  max="14"
                  className="input-control input-sm"
                  value={snapshotParams.transit_utc_offset_hours}
                  onChange={(e) =>
                    onChangeSnapshotParams({
                      ...snapshotParams,
                      transit_utc_offset_hours: Number(e.target.value) || 0,
                    })
                  }
                />
              </div>

              <div className="form-field form-field-btn">
                <button
                  type="button"
                  className="btn-primary btn-sm"
                  onClick={() => onRefreshSnapshot()}
                  disabled={isLoadingSnapshot}
                >
                  {isLoadingSnapshot ? (
                    <Loader2 size={14} className="spin" />
                  ) : (
                    <RefreshCw size={14} />
                  )}
                  {t.transits.updateBtn}
                </button>
              </div>
            </div>

            {/* Highlighted 1-deg Tight Orb vs Standard Orb Toggle */}
            <div className="orb-toolbar">
              <div className="orb-switch-group">
                <button
                  type="button"
                  className={`orb-pill ${
                    snapshotParams.orb_mode === 'tight_1deg' ? 'active-tight' : ''
                  }`}
                  onClick={() => handleOrbModeSwitch('tight_1deg')}
                >
                  <Target size={14} /> {t.transits.tightOrbBtn}
                </button>
                <button
                  type="button"
                  className={`orb-pill ${
                    snapshotParams.orb_mode === 'standard' ? 'active' : ''
                  }`}
                  onClick={() => handleOrbModeSwitch('standard')}
                >
                  {t.transits.standardOrbBtn}
                </button>
              </div>

              <label className="checkbox-inline">
                <input
                  type="checkbox"
                  checked={snapshotParams.slow_planets_only}
                  onChange={(e) => handleSlowToggle(e.target.checked)}
                />
                <span>{t.transits.slowOnlyLabel}</span>
              </label>
            </div>
          </section>

          {snapshotError && <div className="alert-error">{snapshotError}</div>}

          {isLoadingSnapshot && !snapshotData ? (
            <div className="loading-card">
              <Loader2 size={20} className="spin" />
              <span>{t.transits.loadingSnapshot}</span>
            </div>
          ) : snapshotData ? (
            <>
              {/* Active Transit -> Natal Aspects */}
              <section className="card-surface">
                <div className="card-header-row wrap-gap">
                  <div>
                    <h3>
                      <Sparkles size={16} className="icon-accent" />{' '}
                      {t.transits.activeAspectsTitle} (
                      {snapshotData.aspects_to_natal.length})
                    </h3>
                    <p className="card-subtitle">
                      {snapshotData.orb_label_tr} • {snapshotData.transit_date}{' '}
                      {snapshotData.transit_time} (
                      {formatUtcOffset(snapshotParams.transit_utc_offset_hours)})
                    </p>
                  </div>
                </div>

                {snapshotData.aspects_to_natal.length === 0 ? (
                  <p className="empty-hint">{t.transits.noAspectsInOrb}</p>
                ) : (
                  <div className="table-scroll">
                    <table className="astro-table">
                      <thead>
                        <tr>
                          <th>{t.transits.colTransitPlanet}</th>
                          <th>{t.natal.colAspect}</th>
                          <th>{t.transits.colNatalPoint}</th>
                          <th>{t.natal.colOrb}</th>
                          <th>{t.natal.colNature}</th>
                        </tr>
                      </thead>
                      <tbody>
                        {snapshotData.aspects_to_natal.map((asp, idx) => (
                          <tr
                            key={`${asp.point1_id}-${asp.aspect_type}-${asp.point2_id}-${idx}`}
                            className="clickable-row"
                            title={getAspectTooltip(asp.aspect_type, lang)}
                            onClick={() => onSelectPlanet?.(asp.point2_id)}
                          >
                            <td>
                              <span className="glyph-inline">
                                {asp.point1_symbol}
                              </span>{' '}
                              {asp.point1_tr}
                            </td>
                            <td>
                              <span className="aspect-pill">
                                {asp.aspect_symbol} {asp.aspect_tr}
                              </span>
                            </td>
                            <td>
                              <span className="glyph-inline">
                                {asp.point2_symbol}
                              </span>{' '}
                              {asp.point2_tr}
                            </td>
                            <td className="mono-cell">
                              {asp.formatted_orb}{' '}
                              <span className="muted-xs">
                                {asp.is_applying ? '↗' : '↘'}
                              </span>
                            </td>
                            <td>
                              <span
                                className={`badge ${
                                  asp.nature === 'soft'
                                    ? 'badge-soft'
                                    : asp.nature === 'hard'
                                      ? 'badge-hard'
                                      : 'badge-neutral'
                                }`}
                              >
                                {getNatureLabel(asp.nature)}
                              </span>
                            </td>
                          </tr>
                        ))}
                      </tbody>
                    </table>
                  </div>
                )}
              </section>

              {/* Transit Planets & Natal House Placements */}
              <section className="card-surface">
                <div className="card-header-row">
                  <h3>{t.transits.planetsHouseTitle}</h3>
                </div>
                <div className="table-scroll">
                  <table className="astro-table">
                    <thead>
                      <tr>
                        <th>{t.transits.colTransitPlanet}</th>
                        <th>{t.natal.colSignDeg}</th>
                        <th>{t.natal.colHouse}</th>
                        <th>{t.transits.colMotion}</th>
                      </tr>
                    </thead>
                    <tbody>
                      {snapshotData.transit_planets.map((p) => (
                        <tr key={p.id} title={getHouseTooltip(p.house, lang)}>
                          <td>
                            <div className="planet-cell">
                              <span className="planet-glyph">{p.symbol}</span>
                              <span>{p.name_tr}</span>
                            </div>
                          </td>
                          <td>
                            {p.sign_symbol} {p.sign_tr}{' '}
                            <span className="mono-cell">{p.formatted_deg}</span>
                          </td>
                          <td>
                            <span className="house-pill">
                              {formatNatalHouseBadge(p.house)}
                            </span>
                          </td>
                          <td>
                            {p.is_retrograde ? (
                              <span className="badge badge-retro">
                                {t.natal.retroBadge}
                              </span>
                            ) : (
                              <span className="muted-xs">
                                {t.natal.directLabel}
                              </span>
                            )}
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              </section>

              <WhatItMeansCard
                summary={buildTransitSnapshotSummary(snapshotData, lang)}
              />
            </>
          ) : null}
        </>
      ) : (
        /* Mode B: Date-Range Exact Transit Calendar Scanner */
        <>
          <section className="card-surface">
            <div className="card-header-row wrap-gap">
              <div>
                <h3>
                  <Crosshair size={16} className="icon-accent" />{' '}
                  {t.transits.scanTitle}
                </h3>
                <p className="card-subtitle">{t.transits.scanSub}</p>
              </div>
            </div>

            <div className="quick-range-row">
              <button
                type="button"
                className="btn-xs-outline"
                onClick={() => handleQuickRange(3)}
                disabled={isScanning}
              >
                {t.transits.quick3m}
              </button>
              <button
                type="button"
                className="btn-xs-outline"
                onClick={() => handleQuickRange(6)}
                disabled={isScanning}
              >
                {t.transits.quick6m}
              </button>
              <button
                type="button"
                className="btn-xs-outline"
                onClick={() => handleQuickRange(12)}
                disabled={isScanning}
              >
                {t.transits.quick1y}
              </button>
            </div>

            <div className="transit-controls-grid">
              <div className="form-field">
                <label htmlFor="scan-start" className="form-label-sm">
                  {t.transits.scanStartLabel}
                </label>
                <input
                  id="scan-start"
                  type="date"
                  className="input-control input-sm"
                  value={scanStart}
                  onChange={(e) => setScanStart(e.target.value)}
                />
              </div>

              <div className="form-field">
                <label htmlFor="scan-end" className="form-label-sm">
                  {t.transits.scanEndLabel}
                </label>
                <input
                  id="scan-end"
                  type="date"
                  className="input-control input-sm"
                  value={scanEnd}
                  onChange={(e) => setScanEnd(e.target.value)}
                />
              </div>

              <div className="form-field form-field-btn">
                <button
                  type="button"
                  className="btn-primary btn-sm"
                  onClick={() => void runTransitScan()}
                  disabled={isScanning}
                >
                  {isScanning ? (
                    <>
                      <Loader2 size={14} className="spin" />{' '}
                      {t.transits.scanningBtn}
                    </>
                  ) : (
                    <>
                      <CalendarRange size={14} /> {t.transits.scanBtn}
                    </>
                  )}
                </button>
              </div>
            </div>

            <div className="scan-checkbox-row">
              <label className="checkbox-inline">
                <input
                  type="checkbox"
                  checked={scanSlowOnly}
                  onChange={(e) => setScanSlowOnly(e.target.checked)}
                />
                <span>{t.transits.slowOnlyLabel}</span>
              </label>
              <label className="checkbox-inline">
                <input
                  type="checkbox"
                  checked={scanMajorOnly}
                  onChange={(e) => setScanMajorOnly(e.target.checked)}
                />
                <span>{t.transits.majorOnlyLabel}</span>
              </label>
            </div>
          </section>

          {scanError && <div className="alert-error">{scanError}</div>}

          {scanResult ? (
            <section className="card-surface">
              <div className="card-header-row">
                <h3>
                  {t.transits.scanResultsTitle} ({scanResult.total_hits})
                </h3>
                <span className="helper-chip">
                  {scanResult.start_date} → {scanResult.end_date}
                </span>
              </div>

              {scanResult.hits.length === 0 ? (
                <p className="empty-hint">{t.transits.scanEmptyResults}</p>
              ) : (
                <div className="timeline-list">
                  {scanResult.hits.map((hit, idx) => (
                    <div
                      key={`${hit.exact_datetime_utc}-${hit.transiting_id}-${hit.aspect_type}-${hit.natal_id}-${idx}`}
                      className={`timeline-item nature-${hit.nature}`}
                    >
                      <div className="timeline-date-col">
                        <span className="timeline-date">
                          {hit.exact_date_display}
                        </span>
                        <span className="timeline-deg">
                          {hit.sign_symbol} {hit.sign_tr} {hit.formatted_deg}
                        </span>
                      </div>

                      <div className="timeline-body">
                        <div className="timeline-title">
                          <span className="glyph-inline">
                            {hit.transiting_symbol}
                          </span>{' '}
                          <strong>{hit.transiting_tr}</strong>
                          {hit.is_retrograde && (
                            <span className="badge badge-retro">℞</span>
                          )}
                          <span className="aspect-pill">
                            {hit.aspect_symbol} {hit.aspect_tr}
                          </span>
                          <span className="glyph-inline">
                            {hit.natal_symbol}
                          </span>{' '}
                          <strong>
                            {t.transits.natalPrefix} {hit.natal_tr}
                          </strong>
                        </div>
                      </div>

                      <div className="timeline-badge-col">
                        <span
                          className={`badge ${
                            hit.nature === 'soft'
                              ? 'badge-soft'
                              : hit.nature === 'hard'
                                ? 'badge-hard'
                                : 'badge-neutral'
                          }`}
                        >
                          {getNatureLabel(hit.nature)}
                        </span>
                      </div>
                    </div>
                  ))}
                </div>
              )}

              <WhatItMeansCard
                summary={buildTransitScanSummary(scanResult, lang)}
              />
            </section>
          ) : (
            <div className="card-surface muted-empty-card">
              <CalendarRange size={24} className="icon-accent" />
              <p>{t.transits.scanInitialHint}</p>
            </div>
          )}
        </>
      )}
    </div>
  );
}
