import { Compass, Moon, Sparkles, Star, Sun } from 'lucide-react';
import { useLanguage } from '../../i18n/useLanguage';
import type { NatalChartResponse } from '../../types/astrology';
import { getHouseTooltip } from './astroTooltips';
import { WhatItMeansCard } from './WhatItMeansCard';
import {
  buildArabicPartsSummary,
  buildFixedStarsSummary,
} from './humanSummary';

export interface StarsAndPartsPanelProps {
  chart: NatalChartResponse;
  selectedPlanetId?: string | null;
  onSelectPlanet?: (planetId: string | null) => void;
}

export function StarsAndPartsPanel({
  chart,
  selectedPlanetId,
  onSelectPlanet,
}: StarsAndPartsPanelProps) {
  const { lang, t } = useLanguage();

  const formatHouseBadge = (house: number) =>
    lang === 'tr' ? `${house}. ${t.natal.houseShort}` : `${t.natal.houseShort} ${house}`;

  return (
    <div className="panel-stack">
      {/* Fixed Stars Section */}
      <section className="card-surface">
        <div className="card-header-row wrap-gap">
          <div>
            <h3>
              <Star size={16} className="icon-accent" />{' '}
              {t.starsParts.starsTitle} ({chart.fixed_stars.length})
            </h3>
            <p className="card-subtitle">{t.starsParts.starsSub}</p>
          </div>
        </div>

        {chart.fixed_stars.length === 0 ? (
          <div className="empty-state-box">
            <Sparkles size={20} className="icon-accent" />
            <p>{t.starsParts.starsEmpty}</p>
          </div>
        ) : (
          <div className="stars-grid">
            {chart.fixed_stars.map((star, idx) => {
              const isSelected = selectedPlanetId === star.planet_id;
              return (
                <article
                  key={`${star.star_name}-${star.planet_id}-${idx}`}
                  className={`star-card clickable ${isSelected ? 'selected' : ''}`}
                  onClick={() =>
                    onSelectPlanet?.(isSelected ? null : star.planet_id)
                  }
                >
                  <div className="star-card-header">
                    <div>
                      <h4 className="star-title">{star.star_name}</h4>
                      <span className="star-trad">
                        {star.traditional_name_tr}
                        {star.constellation ? ` • ${star.constellation}` : ''}
                      </span>
                    </div>
                    <span className="mag-pill" title={t.starsParts.magTitle}>
                      {t.starsParts.magLabel} {star.magnitude.toFixed(2)}
                    </span>
                  </div>

                  <div className="star-conjunction-row">
                    <span className="star-planet-badge">
                      <span className="glyph-inline">{star.planet_symbol}</span>
                      <strong>{star.planet_tr}</strong>{' '}
                      {t.starsParts.conjunctSuffix}
                    </span>
                    <span className="orb-chip">
                      {t.starsParts.orbPrefix}: {star.formatted_orb}
                    </span>
                  </div>

                  <div className="star-pos-row">
                    <span>
                      {star.sign_symbol} {star.sign_tr} {star.formatted_star_deg}
                    </span>
                  </div>

                  <p className="star-note">{star.note_tr}</p>
                </article>
              );
            })}
          </div>
        )}

        <WhatItMeansCard summary={buildFixedStarsSummary(chart, lang)} />
      </section>

      {/* Classical Arabic Parts Section */}
      <section className="card-surface">
        <div className="card-header-row wrap-gap">
          <div>
            <h3>
              <Compass size={16} className="icon-accent" />{' '}
              {t.starsParts.partsTitle} ({chart.arabic_parts.length})
            </h3>
            <p className="card-subtitle">{t.starsParts.partsSub}</p>
          </div>
          <span className={`sect-pill ${chart.is_day_chart ? 'day' : 'night'}`}>
            {chart.is_day_chart ? <Sun size={14} /> : <Moon size={14} />}
            {chart.is_day_chart
              ? t.starsParts.dayFormulaActive
              : t.starsParts.nightFormulaActive}
          </span>
        </div>

        {chart.arabic_parts.length === 0 ? (
          <p className="empty-hint">{t.starsParts.partsEmpty}</p>
        ) : (
          <div className="parts-list">
            {chart.arabic_parts.map((part) => (
              <div
                key={part.id}
                className="part-card"
                title={getHouseTooltip(part.house, lang)}
              >
                <div className="part-top">
                  <div className="part-name-group">
                    <h4>{part.name_tr}</h4>
                    <code className="formula-code">{part.formula_tr}</code>
                  </div>
                  <div className="part-pos-group">
                    <span className="part-sign">
                      {part.sign_symbol} {part.sign_tr}{' '}
                      <span className="mono-cell">{part.formatted_deg}</span>
                    </span>
                    <span className="house-pill">
                      {formatHouseBadge(part.house)}
                    </span>
                  </div>
                </div>
                <p className="part-meaning">{part.meaning_tr}</p>
              </div>
            ))}
          </div>
        )}

        <WhatItMeansCard summary={buildArabicPartsSummary(chart, lang)} />
      </section>
    </div>
  );
}
