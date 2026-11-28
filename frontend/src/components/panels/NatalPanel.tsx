import { useMemo, useState } from 'react';
import {
  Filter,
  Flame,
  HelpCircle,
  Info,
  Moon,
  Sparkles,
  Sun,
} from 'lucide-react';
import { useLanguage } from '../../i18n/useLanguage';
import type { AspectItem, NatalChartResponse, PlanetPosition } from '../../types/astrology';
import {
  ELEMENT_META,
  MAJOR_ASPECT_TYPES,
  MODALITY_META,
  getAspectTooltip,
  getHouseTooltip,
  getPlanetTooltip,
  normalizeElementLabel,
  normalizeModalityLabel,
  resolveLookupCount,
} from './astroTooltips';
import { WhatItMeansCard } from './WhatItMeansCard';
import {
  buildNatalAspectsSummary,
  buildNatalBalanceSummary,
  buildNatalIdentitySummary,
} from './humanSummary';

export interface NatalPanelProps {
  chart: NatalChartResponse;
  selectedPlanetId: string | null;
  onSelectPlanet: (planetId: string | null) => void;
}

export function NatalPanel({
  chart,
  selectedPlanetId,
  onSelectPlanet,
}: NatalPanelProps) {
  const { lang, t } = useLanguage();
  const [aspectFilter, setAspectFilter] = useState<'major' | 'all'>('major');
  const [filterBySelected, setFilterBySelected] = useState(false);
  const [activeHelpId, setActiveHelpId] = useState<string | null>(null);

  const sun = chart.planets.find((p) => p.id.toLowerCase() === 'sun');
  const moon = chart.planets.find((p) => p.id.toLowerCase() === 'moon');

  const elementTotal = useMemo(() => {
    return ELEMENT_META.reduce(
      (sum, item) => sum + resolveLookupCount(chart.summary.elements, item.keys),
      0,
    );
  }, [chart.summary.elements]);

  const modalityTotal = useMemo(() => {
    return MODALITY_META.reduce(
      (sum, item) => sum + resolveLookupCount(chart.summary.modalities, item.keys),
      0,
    );
  }, [chart.summary.modalities]);

  const dominantElementLabel = normalizeElementLabel(
    chart.summary.dominant_element,
    lang,
  );
  const dominantModalityLabel = normalizeModalityLabel(
    chart.summary.dominant_modality,
    lang,
  );

  const filteredAspects = useMemo(() => {
    return chart.aspects.filter((asp) => {
      if (
        aspectFilter === 'major' &&
        !MAJOR_ASPECT_TYPES.has(asp.aspect_type.toLowerCase())
      ) {
        return false;
      }
      if (filterBySelected && selectedPlanetId) {
        return (
          asp.point1_id === selectedPlanetId || asp.point2_id === selectedPlanetId
        );
      }
      return true;
    });
  }, [chart.aspects, aspectFilter, filterBySelected, selectedPlanetId]);

  const selectedPlanetObj: PlanetPosition | undefined = useMemo(
    () =>
      selectedPlanetId
        ? chart.planets.find((p) => p.id === selectedPlanetId) ||
          (chart.ascendant.id === selectedPlanetId ? chart.ascendant : undefined) ||
          (chart.midheaven.id === selectedPlanetId ? chart.midheaven : undefined)
        : undefined,
    [chart, selectedPlanetId],
  );

  const formatHouseBadge = (house: number) =>
    lang === 'tr' ? `${house}. ${t.natal.houseShort}` : `${t.natal.houseShort} ${house}`;

  const getNatureBadge = (nature: AspectItem['nature']) => {
    if (nature === 'soft') return { text: t.natal.natureSoft, cls: 'badge-soft' };
    if (nature === 'hard') return { text: t.natal.natureHard, cls: 'badge-hard' };
    return { text: t.natal.natureNeutral, cls: 'badge-neutral' };
  };

  return (
    <div className="panel-stack">
      {/* Quick Summary Cards */}
      <section className="summary-cards-grid" aria-label={t.tabs.natal}>
        <div
          className="stat-card clickable"
          onClick={() =>
            onSelectPlanet(
              selectedPlanetId === chart.ascendant.id ? null : chart.ascendant.id,
            )
          }
          title={getPlanetTooltip('asc', lang)}
        >
          <span className="stat-label">{t.natal.ascLabel}</span>
          <div className="stat-value">
            <span className="sign-glyph">{chart.ascendant.sign_symbol}</span>
            <span>
              {chart.ascendant.sign_tr} {chart.ascendant.formatted_deg}
            </span>
          </div>
          <span className="stat-sub">{t.natal.ascSub}</span>
        </div>

        <div
          className="stat-card clickable"
          onClick={() =>
            sun && onSelectPlanet(selectedPlanetId === sun.id ? null : sun.id)
          }
          title={getPlanetTooltip('sun', lang)}
        >
          <span className="stat-label">{t.natal.sunLabel}</span>
          <div className="stat-value">
            <span className="sign-glyph">{sun?.sign_symbol ?? '☉'}</span>
            <span>{sun ? `${sun.sign_tr} ${sun.formatted_deg}` : '—'}</span>
          </div>
          <span className="stat-sub">
            {sun ? `${formatHouseBadge(sun.house)} • ${t.natal.sunSubSuffix}` : ''}
          </span>
        </div>

        <div
          className="stat-card clickable"
          onClick={() =>
            moon &&
            onSelectPlanet(selectedPlanetId === moon.id ? null : moon.id)
          }
          title={getPlanetTooltip('moon', lang)}
        >
          <span className="stat-label">{t.natal.moonLabel}</span>
          <div className="stat-value">
            <span className="sign-glyph">{moon?.sign_symbol ?? '☽'}</span>
            <span>{moon ? `${moon.sign_tr} ${moon.formatted_deg}` : '—'}</span>
          </div>
          <span className="stat-sub">
            {moon
              ? `${formatHouseBadge(moon.house)} • ${t.natal.moonSubSuffix}`
              : ''}
          </span>
        </div>

        <div
          className="stat-card clickable"
          onClick={() =>
            onSelectPlanet(
              selectedPlanetId === chart.midheaven.id ? null : chart.midheaven.id,
            )
          }
          title={getPlanetTooltip('mc', lang)}
        >
          <span className="stat-label">{t.natal.mcLabel}</span>
          <div className="stat-value">
            <span className="sign-glyph">{chart.midheaven.sign_symbol}</span>
            <span>
              {chart.midheaven.sign_tr} {chart.midheaven.formatted_deg}
            </span>
          </div>
          <span className="stat-sub">{t.natal.mcSub}</span>
        </div>
      </section>

      {/* Sect & Meta Strip */}
      <div className="meta-strip">
        <span className={`sect-pill ${chart.is_day_chart ? 'day' : 'night'}`}>
          {chart.is_day_chart ? <Sun size={14} /> : <Moon size={14} />}
          {chart.summary.sect_tr ||
            (chart.is_day_chart ? t.natal.dayChart : t.natal.nightChart)}
        </span>
        <span className="meta-chip">
          {t.natal.houseSystemPrefix}: {chart.house_system_name_tr}
        </span>
        <span className="meta-chip">{chart.resolved_timezone_summary}</span>
      </div>

      <WhatItMeansCard summary={buildNatalIdentitySummary(chart, lang)} />

      {/* Element & Modality Balance */}
      <section className="card-surface">
        <div className="card-header-row">
          <h3>
            <Flame size={16} className="icon-accent" /> {t.natal.balanceTitle}
          </h3>
          <span className="helper-chip">
            {t.natal.dominantPrefix}: <strong>{dominantElementLabel}</strong> •{' '}
            <strong>{dominantModalityLabel}</strong>
          </span>
        </div>

        <div className="balance-grid-2">
          <div className="balance-group">
            <h4 className="balance-subtitle">{t.natal.elementsSubtitle}</h4>
            {ELEMENT_META.map((el) => {
              const count = resolveLookupCount(chart.summary.elements, el.keys);
              const pct =
                elementTotal > 0 ? Math.round((count / elementTotal) * 100) : 0;
              const loc = t.elements[el.id];
              const isDominant = loc.label === dominantElementLabel;
              return (
                <div key={el.id} className="balance-row">
                  <div className="balance-label-row">
                    <span>
                      <strong>{loc.label}</strong>{' '}
                      <span className="muted-sm">({loc.desc})</span>
                    </span>
                    <span className="balance-count">
                      {count} {isDominant ? '★' : ''}
                    </span>
                  </div>
                  <div className="progress-track">
                    <div
                      className="progress-fill"
                      style={{
                        width: `${Math.max(pct, count > 0 ? 8 : 0)}%`,
                        backgroundColor: el.color,
                      }}
                    />
                  </div>
                </div>
              );
            })}
          </div>

          <div className="balance-group">
            <h4 className="balance-subtitle">{t.natal.modalitiesSubtitle}</h4>
            {MODALITY_META.map((mod) => {
              const count = resolveLookupCount(
                chart.summary.modalities,
                mod.keys,
              );
              const pct =
                modalityTotal > 0 ? Math.round((count / modalityTotal) * 100) : 0;
              const loc = t.modalities[mod.id];
              const isDominant = loc.label === dominantModalityLabel;
              return (
                <div key={mod.id} className="balance-row">
                  <div className="balance-label-row">
                    <span>
                      <strong>{loc.label}</strong>{' '}
                      <span className="muted-sm">({loc.desc})</span>
                    </span>
                    <span className="balance-count">
                      {count} {isDominant ? '★' : ''}
                    </span>
                  </div>
                  <div className="progress-track">
                    <div
                      className="progress-fill"
                      style={{
                        width: `${Math.max(pct, count > 0 ? 8 : 0)}%`,
                        backgroundColor: mod.color,
                      }}
                    />
                  </div>
                </div>
              );
            })}
          </div>
        </div>

        <WhatItMeansCard summary={buildNatalBalanceSummary(chart, lang)} />
      </section>

      {/* Planets & Points Table */}
      <section className="card-surface">
        <div className="card-header-row">
          <div>
            <h3>
              <Sparkles size={16} className="icon-accent" />{' '}
              {t.natal.planetsTitle}
            </h3>
            <p className="card-subtitle">{t.natal.planetsSub}</p>
          </div>
          {selectedPlanetId && (
            <button
              type="button"
              className="btn-xs-outline"
              onClick={() => onSelectPlanet(null)}
            >
              {t.natal.clearSelection} (
              {selectedPlanetObj?.name_tr ?? selectedPlanetId})
            </button>
          )}
        </div>

        <div className="table-scroll">
          <table className="astro-table">
            <thead>
              <tr>
                <th>{t.natal.colPlanet}</th>
                <th>{t.natal.colSignDeg}</th>
                <th>{t.natal.colHouse}</th>
                <th>{t.natal.colStatusDignity}</th>
                <th className="th-center">{t.natal.colTip}</th>
              </tr>
            </thead>
            <tbody>
              {chart.planets.map((p) => {
                const isSelected = selectedPlanetId === p.id;
                const helpOpen = activeHelpId === p.id;
                const planetTip = getPlanetTooltip(p.id, lang);
                const houseTip = getHouseTooltip(p.house, lang);
                return (
                  <FragmentRow
                    key={p.id}
                    planet={p}
                    houseLabel={formatHouseBadge(p.house)}
                    isSelected={isSelected}
                    helpOpen={helpOpen}
                    planetTip={planetTip}
                    houseTip={houseTip}
                    retroLabel={t.natal.retroBadge}
                    directLabel={t.natal.directLabel}
                    tipBtnTitle={t.natal.tipBtnTitle}
                    onSelect={() => onSelectPlanet(isSelected ? null : p.id)}
                    onToggleHelp={() =>
                      setActiveHelpId(helpOpen ? null : p.id)
                    }
                  />
                );
              })}
            </tbody>
          </table>
        </div>
      </section>

      {/* House Cusps & Rulers */}
      <section className="card-surface">
        <div className="card-header-row">
          <h3>{t.natal.housesTitle}</h3>
          <span className="helper-chip">{chart.house_system_name_tr}</span>
        </div>

        <div className="houses-grid">
          {chart.houses.map((h) => (
            <div
              key={h.house}
              className="house-card"
              title={getHouseTooltip(h.house, lang)}
            >
              <div className="house-card-top">
                <span className="house-num">{formatHouseBadge(h.house)}</span>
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

      {/* Natal Aspects Table */}
      <section className="card-surface">
        <div className="card-header-row wrap-gap">
          <div>
            <h3>
              {t.natal.aspectsTitle} ({filteredAspects.length})
            </h3>
            <p className="card-subtitle">{t.natal.aspectsSub}</p>
          </div>
          <div className="filter-controls">
            <div className="segmented-mini">
              <button
                type="button"
                className={aspectFilter === 'major' ? 'active' : ''}
                onClick={() => setAspectFilter('major')}
              >
                {t.natal.filterMajor}
              </button>
              <button
                type="button"
                className={aspectFilter === 'all' ? 'active' : ''}
                onClick={() => setAspectFilter('all')}
              >
                {t.natal.filterAll}
              </button>
            </div>
            {selectedPlanetId && (
              <button
                type="button"
                className={`btn-xs-toggle ${filterBySelected ? 'active' : ''}`}
                onClick={() => setFilterBySelected((v) => !v)}
              >
                <Filter size={12} /> {t.natal.filterOnlySelected}{' '}
                {selectedPlanetObj?.name_tr ?? ''}
              </button>
            )}
          </div>
        </div>

        {filteredAspects.length === 0 ? (
          <p className="empty-hint">{t.natal.noMatchingAspects}</p>
        ) : (
          <div className="table-scroll">
            <table className="astro-table">
              <thead>
                <tr>
                  <th>{t.natal.colPoint1}</th>
                  <th>{t.natal.colAspect}</th>
                  <th>{t.natal.colPoint2}</th>
                  <th>{t.natal.colOrb}</th>
                  <th>{t.natal.colNature}</th>
                </tr>
              </thead>
              <tbody>
                {filteredAspects.map((asp, idx) => {
                  const natureInfo = getNatureBadge(asp.nature);
                  const isHighlighted =
                    selectedPlanetId &&
                    (asp.point1_id === selectedPlanetId ||
                      asp.point2_id === selectedPlanetId);
                  return (
                    <tr
                      key={`${asp.point1_id}-${asp.aspect_type}-${asp.point2_id}-${idx}`}
                      className={`clickable-row ${isHighlighted ? 'row-selected' : ''}`}
                      title={getAspectTooltip(asp.aspect_type, lang)}
                      onClick={() => onSelectPlanet(asp.point1_id)}
                    >
                      <td>
                        <span className="glyph-inline">{asp.point1_symbol}</span>{' '}
                        {asp.point1_tr}
                      </td>
                      <td>
                        <span
                          className="aspect-pill"
                          title={getAspectTooltip(asp.aspect_type, lang)}
                        >
                          <span>{asp.aspect_symbol}</span> {asp.aspect_tr}
                        </span>
                      </td>
                      <td>
                        <span className="glyph-inline">{asp.point2_symbol}</span>{' '}
                        {asp.point2_tr}
                      </td>
                      <td className="mono-cell">
                        {asp.formatted_orb}{' '}
                        <span className="muted-xs">
                          {asp.is_applying
                            ? t.natal.applyingShort
                            : t.natal.separatingShort}
                        </span>
                      </td>
                      <td>
                        <span className={`badge ${natureInfo.cls}`}>
                          {natureInfo.text}
                        </span>
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        )}

        <WhatItMeansCard summary={buildNatalAspectsSummary(chart, lang)} />
      </section>
    </div>
  );
}

interface FragmentRowProps {
  planet: PlanetPosition;
  houseLabel: string;
  isSelected: boolean;
  helpOpen: boolean;
  planetTip: string;
  houseTip: string;
  retroLabel: string;
  directLabel: string;
  tipBtnTitle: string;
  onSelect: () => void;
  onToggleHelp: () => void;
}

function FragmentRow({
  planet,
  houseLabel,
  isSelected,
  helpOpen,
  planetTip,
  houseTip,
  retroLabel,
  directLabel,
  tipBtnTitle,
  onSelect,
  onToggleHelp,
}: FragmentRowProps) {
  return (
    <>
      <tr
        className={`clickable-row ${isSelected ? 'row-selected' : ''}`}
        onClick={onSelect}
        title={planetTip}
      >
        <td>
          <div className="planet-cell">
            <span className="planet-glyph">{planet.symbol}</span>
            <span className="planet-name">{planet.name_tr}</span>
          </div>
        </td>
        <td>
          <span className="sign-inline">{planet.sign_symbol}</span>{' '}
          {planet.sign_tr}{' '}
          <span className="mono-cell">{planet.formatted_deg}</span>
        </td>
        <td title={houseTip}>
          <span className="house-pill">{houseLabel}</span>
        </td>
        <td>
          <div className="status-badges">
            {planet.is_retrograde && (
              <span className="badge badge-retro">{retroLabel}</span>
            )}
            {planet.dignity_tr && (
              <span className="badge badge-dignity">{planet.dignity_tr}</span>
            )}
            {!planet.is_retrograde && !planet.dignity_tr && (
              <span className="muted-xs">{directLabel}</span>
            )}
          </div>
        </td>
        <td className="th-center">
          <button
            type="button"
            className={`btn-help-pill ${helpOpen ? 'active' : ''}`}
            onClick={(e) => {
              e.stopPropagation();
              onToggleHelp();
            }}
            aria-label={planet.name_tr}
            title={tipBtnTitle}
          >
            <HelpCircle size={14} />
          </button>
        </td>
      </tr>
      {helpOpen && (
        <tr className="help-drawer-row">
          <td colSpan={5}>
            <div className="beginner-tooltip-box">
              <Info size={15} className="icon-accent shrink-0" />
              <div>
                <p>{planetTip}</p>
                <p className="muted-sm">{houseTip}</p>
              </div>
            </div>
          </td>
        </tr>
      )}
    </>
  );
}
