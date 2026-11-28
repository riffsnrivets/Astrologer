import { useState } from 'react';
import {
  Calendar,
  Hourglass,
  Info,
  Loader2,
  Moon,
  RefreshCw,
  Sparkles,
} from 'lucide-react';
import { useLanguage } from '../../i18n/useLanguage';
import type { ProgressionResponse } from '../../types/astrology';
import {
  addYearsToIsoDate,
  formatLocalToday,
  getAspectTooltip,
  getHouseTooltip,
} from './astroTooltips';
import { WhatItMeansCard } from './WhatItMeansCard';
import { buildProgressionSummary } from './humanSummary';

export interface ProgressionsPanelProps {
  targetDate: string;
  onChangeTargetDate: (nextDate: string) => void;
  progressionData: ProgressionResponse | null;
  isLoading: boolean;
  error: string | null;
  onRefresh: (dateOverride?: string) => void;
  onSelectPlanet?: (planetId: string | null) => void;
}

export function ProgressionsPanel({
  targetDate,
  onChangeTargetDate,
  progressionData,
  isLoading,
  error,
  onRefresh,
  onSelectPlanet,
}: ProgressionsPanelProps) {
  const { lang, t } = useLanguage();
  const [aspectScope, setAspectScope] = useState<'to_natal' | 'internal'>(
    'to_natal',
  );

  const progSun = progressionData?.progressed_planets.find(
    (p) => p.id.toLowerCase() === 'sun',
  );
  const progMoon = progressionData?.progressed_planets.find(
    (p) => p.id.toLowerCase() === 'moon',
  );

  const jumpYears = (delta: number) => {
    const next = addYearsToIsoDate(targetDate, delta);
    onChangeTargetDate(next);
    onRefresh(next);
  };

  const setToday = () => {
    const today = formatLocalToday();
    onChangeTargetDate(today);
    onRefresh(today);
  };

  const formatHouseBadge = (house: number, suffix: string) =>
    lang === 'tr' ? `${house}. ${suffix}` : `${suffix} ${house}`;

  const getNatureLabel = (nature: 'hard' | 'soft' | 'neutral') => {
    if (nature === 'soft') return t.natal.natureSoft;
    if (nature === 'hard') return t.natal.natureHard;
    return t.natal.natureNeutral;
  };

  return (
    <div className="panel-stack">
      {/* Date Selector & Method Info */}
      <section className="card-surface">
        <div className="card-header-row wrap-gap">
          <div>
            <h3>
              <Hourglass size={16} className="icon-accent" />{' '}
              {t.progressions.title}
            </h3>
            <p className="card-subtitle">{t.progressions.subtitle}</p>
          </div>
          <div className="quick-range-row">
            <button
              type="button"
              className="btn-xs-outline"
              onClick={() => jumpYears(-1)}
            >
              {t.progressions.minus1y}
            </button>
            <button
              type="button"
              className="btn-accent-soft btn-sm"
              onClick={setToday}
            >
              {t.progressions.todayBtn}
            </button>
            <button
              type="button"
              className="btn-xs-outline"
              onClick={() => jumpYears(1)}
            >
              {t.progressions.plus1y}
            </button>
          </div>
        </div>

        <div className="progression-controls-row">
          <div className="form-field">
            <label htmlFor="prog-date" className="form-label-sm">
              <Calendar size={13} /> {t.progressions.targetDateLabel}
            </label>
            <input
              id="prog-date"
              type="date"
              className="input-control input-sm"
              value={targetDate}
              onChange={(e) => onChangeTargetDate(e.target.value)}
            />
          </div>
          <div className="form-field form-field-btn">
            <button
              type="button"
              className="btn-primary btn-sm"
              onClick={() => onRefresh()}
              disabled={isLoading}
            >
              {isLoading ? (
                <Loader2 size={14} className="spin" />
              ) : (
                <RefreshCw size={14} />
              )}
              {t.progressions.calculateBtn}
            </button>
          </div>
        </div>

        {progressionData && (
          <div className="meta-strip">
            <span className="meta-chip">
              {t.progressions.ageLabel}:{' '}
              <strong>
                {progressionData.age_years.toFixed(2)}{' '}
                {t.progressions.yearsUnit}
              </strong>
            </span>
            <span className="meta-chip">
              {t.progressions.ephemerisDateLabel}:{' '}
              <strong>{progressionData.ephemeris_date_ut}</strong>
            </span>
          </div>
        )}
      </section>

      {error && <div className="alert-error">{error}</div>}

      {isLoading && !progressionData ? (
        <div className="loading-card">
          <Loader2 size={20} className="spin" />
          <span>{t.progressions.loading}</span>
        </div>
      ) : progressionData ? (
        <>
          {/* Highlight Cards (especially Progressed Moon!) */}
          <section className="summary-cards-grid">
            <div className="stat-card stat-card-highlight">
              <span className="stat-label">
                <Moon size={13} /> {t.progressions.progMoonTitle}
              </span>
              <div className="stat-value">
                <span className="sign-glyph">
                  {progMoon?.sign_symbol ?? '☽'}
                </span>
                <span>
                  {progMoon
                    ? `${progMoon.sign_tr} ${progMoon.formatted_deg}`
                    : '—'}
                </span>
              </div>
              <span className="stat-sub">
                {progMoon
                  ? `${formatHouseBadge(progMoon.house, t.progressions.natalHouseLabel)}${
                      progMoon.secondary_house
                        ? ` • ${formatHouseBadge(progMoon.secondary_house, t.progressions.progHouseShort)}`
                        : ''
                    }`
                  : ''}
              </span>
            </div>

            <div className="stat-card">
              <span className="stat-label">{t.progressions.progSunTitle}</span>
              <div className="stat-value">
                <span className="sign-glyph">
                  {progSun?.sign_symbol ?? '☉'}
                </span>
                <span>
                  {progSun ? `${progSun.sign_tr} ${progSun.formatted_deg}` : '—'}
                </span>
              </div>
              <span className="stat-sub">
                {progSun
                  ? formatHouseBadge(progSun.house, t.progressions.natalHouseLabel)
                  : ''}
              </span>
            </div>

            <div className="stat-card">
              <span className="stat-label">{t.progressions.progAscTitle}</span>
              <div className="stat-value">
                <span className="sign-glyph">
                  {progressionData.progressed_ascendant.sign_symbol}
                </span>
                <span>
                  {progressionData.progressed_ascendant.sign_tr}{' '}
                  {progressionData.progressed_ascendant.formatted_deg}
                </span>
              </div>
              <span className="stat-sub">{t.progressions.currApproachSub}</span>
            </div>

            <div className="stat-card">
              <span className="stat-label">{t.progressions.progMcTitle}</span>
              <div className="stat-value">
                <span className="sign-glyph">
                  {progressionData.progressed_midheaven.sign_symbol}
                </span>
                <span>
                  {progressionData.progressed_midheaven.sign_tr}{' '}
                  {progressionData.progressed_midheaven.formatted_deg}
                </span>
              </div>
              <span className="stat-sub">{t.progressions.currCareerSub}</span>
            </div>
          </section>

          <div className="beginner-tooltip-box">
            <Info size={16} className="icon-accent shrink-0" />
            <p>{t.progressions.progMoonTip}</p>
          </div>

          <WhatItMeansCard
            summary={buildProgressionSummary(progressionData, lang)}
          />

          {/* Progressed -> Natal Aspects & Internal Aspects */}
          <section className="card-surface">
            <div className="card-header-row wrap-gap">
              <div>
                <h3>
                  <Sparkles size={16} className="icon-accent" />{' '}
                  {t.progressions.aspectsTitle}
                </h3>
                <p className="card-subtitle">{t.progressions.aspectsSub}</p>
              </div>
              <div className="segmented-mini">
                <button
                  type="button"
                  className={aspectScope === 'to_natal' ? 'active' : ''}
                  onClick={() => setAspectScope('to_natal')}
                >
                  {t.progressions.scopeToNatal} (
                  {progressionData.aspects_to_natal.length})
                </button>
                <button
                  type="button"
                  className={aspectScope === 'internal' ? 'active' : ''}
                  onClick={() => setAspectScope('internal')}
                >
                  {t.progressions.scopeInternal} (
                  {progressionData.progressed_internal_aspects.length})
                </button>
              </div>
            </div>

            {(() => {
              const list =
                aspectScope === 'to_natal'
                  ? progressionData.aspects_to_natal
                  : progressionData.progressed_internal_aspects;
              if (list.length === 0) {
                return <p className="empty-hint">{t.progressions.noAspects}</p>;
              }
              return (
                <div className="table-scroll">
                  <table className="astro-table">
                    <thead>
                      <tr>
                        <th>
                          {aspectScope === 'to_natal'
                            ? t.progressions.colProgressed
                            : t.progressions.colProgPoint1}
                        </th>
                        <th>{t.natal.colAspect}</th>
                        <th>
                          {aspectScope === 'to_natal'
                            ? t.transits.colNatalPoint
                            : t.progressions.colProgPoint2}
                        </th>
                        <th>{t.natal.colOrb}</th>
                        <th>{t.natal.colNature}</th>
                      </tr>
                    </thead>
                    <tbody>
                      {list.map((asp, idx) => (
                        <tr
                          key={`${asp.point1_id}-${asp.aspect_type}-${asp.point2_id}-${idx}`}
                          className="clickable-row"
                          title={getAspectTooltip(asp.aspect_type, lang)}
                          onClick={() =>
                            aspectScope === 'to_natal' &&
                            onSelectPlanet?.(asp.point2_id)
                          }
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
                          <td className="mono-cell">{asp.formatted_orb}</td>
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
              );
            })()}
          </section>

          {/* Progressed Planets Table */}
          <section className="card-surface">
            <div className="card-header-row">
              <h3>{t.progressions.planetsTitle}</h3>
            </div>
            <div className="table-scroll">
              <table className="astro-table">
                <thead>
                  <tr>
                    <th>{t.natal.colPlanet}</th>
                    <th>{t.natal.colSignDeg}</th>
                    <th>{t.progressions.natalHouseLabel}</th>
                    <th>{t.progressions.colProgHouse}</th>
                    <th>{t.transits.colMotion}</th>
                  </tr>
                </thead>
                <tbody>
                  {progressionData.progressed_planets.map((p) => (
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
                          {formatHouseBadge(p.house, t.natal.houseShort)}
                        </span>
                      </td>
                      <td>
                        {p.secondary_house ? (
                          <span className="house-pill house-pill-sec">
                            {formatHouseBadge(p.secondary_house, t.natal.houseShort)}
                          </span>
                        ) : (
                          '—'
                        )}
                      </td>
                      <td>
                        {p.is_retrograde ? (
                          <span className="badge badge-retro">
                            {t.natal.retroBadge}
                          </span>
                        ) : (
                          <span className="muted-xs">{t.natal.directLabel}</span>
                        )}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </section>

          {/* Progressed Houses */}
          <section className="card-surface">
            <div className="card-header-row">
              <h3>{t.progressions.housesTitle}</h3>
            </div>
            <div className="houses-grid">
              {progressionData.progressed_houses.map((h) => (
                <div key={h.house} className="house-card">
                  <div className="house-card-top">
                    <span className="house-num">
                      {formatHouseBadge(h.house, t.natal.houseShort)}
                    </span>
                    <span className="house-deg">
                      {h.sign_symbol} {h.sign_tr} {h.formatted_deg}
                    </span>
                  </div>
                  <div className="house-card-sub">
                    <span>
                      {t.natal.rulerPrefix}: {h.ruler_tr}
                    </span>
                  </div>
                </div>
              ))}
            </div>
          </section>
        </>
      ) : null}
    </div>
  );
}
