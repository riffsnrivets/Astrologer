import { useMemo, useRef, useState } from 'react';
import {
  Brain,
  ChevronDown,
  ChevronUp,
  Flame,
  Heart,
  HeartHandshake,
  Loader2,
  Orbit,
  RefreshCw,
  Sparkles,
  Target,
  Upload,
  Users,
} from 'lucide-react';
import { importAstrologFile } from '../../api/client';
import { interpolate } from '../../i18n/translations';
import { useLanguage } from '../../i18n/useLanguage';
import type {
  AspectItem,
  BirthDataInput,
  PlanetPosition,
  SavedProfile,
  SynastryCategory,
  SynastryResponse,
} from '../../types/astrology';
import { BirthLocationTimezoneFields } from './BirthLocationTimezoneFields';
import { getAspectTooltip, getHouseTooltip } from './astroTooltips';
import { WhatItMeansCard } from './WhatItMeansCard';
import {
  buildSynastryCompatibilitySummary,
  buildSynastryOverlaysSummary,
} from './humanSummary';

export interface SynastryParams {
  orb_mode: 'standard' | 'tight';
  include_minor_aspects: boolean;
}

export interface SynastryPanelProps {
  person1Name: string;
  partnerData: BirthDataInput;
  onChangePartner: (next: BirthDataInput) => void;
  synastryParams: SynastryParams;
  onChangeSynastryParams: (next: SynastryParams) => void;
  synastryData: SynastryResponse | null;
  isLoading: boolean;
  error: string | null;
  onRefresh: (partnerOverride?: BirthDataInput, paramsOverride?: SynastryParams) => void;
  profiles: SavedProfile[];
  selectedPlanetId?: string | null;
  onSelectPlanet?: (planetId: string | null) => void;
  onNotify?: (message: string, kind?: 'success' | 'error' | 'info') => void;
}

type AspectFilterKind = 'all' | 'soft' | 'hard' | 'tight';

function renderCategoryIcon(category: SynastryCategory) {
  switch (category) {
    case 'romance_attraction':
      return <Flame size={15} className="cat-icon-romance" />;
    case 'emotional_harmony':
      return <Heart size={15} className="cat-icon-emotional" />;
    case 'soul_karmic':
      return <Sparkles size={15} className="cat-icon-soul" />;
    case 'communication_mind':
      return <Brain size={15} className="cat-icon-mind" />;
    case 'growth_challenge':
      return <Target size={15} className="cat-icon-growth" />;
  }
}

export function SynastryPanel({
  person1Name,
  partnerData,
  onChangePartner,
  synastryParams,
  onChangeSynastryParams,
  synastryData,
  isLoading,
  error,
  onRefresh,
  profiles,
  selectedPlanetId,
  onSelectPlanet,
  onNotify,
}: SynastryPanelProps) {
  const { lang, t } = useLanguage();
  const [showPartnerForm, setShowPartnerForm] = useState(false);
  const [isImportingPartnerAs, setIsImportingPartnerAs] = useState(false);
  const [overlayDirection, setOverlayDirection] = useState<'p2in1' | 'p1in2'>('p2in1');
  const [aspectFilter, setAspectFilter] = useState<AspectFilterKind>('all');
  const [selectedProfileId, setSelectedProfileId] = useState<string>('');

  const fileInputRef = useRef<HTMLInputElement>(null);

  const handleSelectSavedPartner = (profileId: string) => {
    setSelectedProfileId(profileId);
    const found = profiles.find((p) => p.id === profileId);
    if (!found) return;
    const nextPartner = { ...found.birth_data, lang };
    onChangePartner(nextPartner);
    onRefresh(nextPartner, synastryParams);
  };

  const handleImportPartnerAs = async (
    event: React.ChangeEvent<HTMLInputElement>,
  ) => {
    const file = event.target.files?.[0];
    event.target.value = '';
    if (!file) return;

    setIsImportingPartnerAs(true);
    try {
      const content = await file.text();
      const imported = await importAstrologFile(content);
      const nextPartner = { ...imported, lang };
      onChangePartner(nextPartner);
      onRefresh(nextPartner, synastryParams);
      onNotify?.(
        interpolate(t.synastry.importPartnerSuccess, { file: file.name }),
        'success',
      );
    } catch (err) {
      onNotify?.(
        err instanceof Error ? err.message : t.birthForm.importAsErr,
        'error',
      );
    } finally {
      setIsImportingPartnerAs(false);
    }
  };

  const handleOrbSwitch = (mode: 'standard' | 'tight') => {
    const next = { ...synastryParams, orb_mode: mode };
    onChangeSynastryParams(next);
    onRefresh(partnerData, next);
  };

  const handleMinorToggle = (includeMinor: boolean) => {
    const next = { ...synastryParams, include_minor_aspects: includeMinor };
    onChangeSynastryParams(next);
    onRefresh(partnerData, next);
  };

  const filteredInterAspects = useMemo(() => {
    if (!synastryData) return [];
    const sorted = [...synastryData.inter_aspects].sort((a, b) => a.orb - b.orb);
    return sorted.filter((asp) => {
      if (aspectFilter === 'soft') return asp.nature === 'soft';
      if (aspectFilter === 'hard') return asp.nature === 'hard';
      if (aspectFilter === 'tight') return asp.orb <= 2.0;
      return true;
    });
  }, [synastryData, aspectFilter]);

  const formatHouseBadge = (house: number) =>
    lang === 'tr' ? `${house}. ${t.natal.houseShort}` : `${t.natal.houseShort} ${house}`;

  const getNatureBadge = (nature: AspectItem['nature']) => {
    if (nature === 'soft') return { text: t.natal.natureSoft, cls: 'badge-soft' };
    if (nature === 'hard') return { text: t.natal.natureHard, cls: 'badge-hard' };
    return { text: t.natal.natureNeutral, cls: 'badge-neutral' };
  };

  const p1Display = synastryData?.chart1.input.name || person1Name;
  const p2Display = synastryData?.chart2.input.name || partnerData.name;

  const activeOverlayList: PlanetPosition[] = synastryData
    ? overlayDirection === 'p2in1'
      ? synastryData.person2_in_person1_houses
      : synastryData.person1_in_person2_houses
    : [];

  return (
    <div className="panel-stack">
      {/* Partner Selector, Inline Form & Orb Controls */}
      <section className="card-surface">
        <div className="card-header-row wrap-gap">
          <div>
            <h3>
              <HeartHandshake size={17} className="icon-accent" />{' '}
              {t.synastry.title}
            </h3>
            <p className="card-subtitle">{t.synastry.subtitle}</p>
          </div>
          <div className="partner-header-actions">
            <input
              ref={fileInputRef}
              type="file"
              accept=".as,.dat,.txt"
              className="sr-only"
              onChange={handleImportPartnerAs}
            />
            <button
              type="button"
              className="btn-secondary btn-sm"
              onClick={() => fileInputRef.current?.click()}
              disabled={isImportingPartnerAs}
            >
              {isImportingPartnerAs ? (
                <Loader2 size={14} className="spin" />
              ) : (
                <Upload size={14} />
              )}
              {t.synastry.importPartnerAs}
            </button>
            <button
              type="button"
              className="btn-xs-outline"
              onClick={() => setShowPartnerForm((v) => !v)}
            >
              {showPartnerForm ? (
                <>
                  <ChevronUp size={13} /> {t.synastry.hidePartnerToggle}
                </>
              ) : (
                <>
                  <ChevronDown size={13} /> {t.synastry.editPartnerToggle}
                </>
              )}
            </button>
          </div>
        </div>

        {/* Partner Quick Summary & Profile Dropdown */}
        <div className="partner-picker-row">
          <div className="partner-summary-pill">
            <Users size={15} className="icon-accent" />
            <div>
              <strong>{partnerData.name}</strong>
              <span className="muted-sm">
                {' '}
                • {partnerData.date} {partnerData.time} •{' '}
                {partnerData.location_name}
              </span>
            </div>
          </div>

          {profiles.length > 0 && (
            <div className="partner-profile-select-wrap">
              <label htmlFor="synastry-profile-select" className="sr-only">
                {t.synastry.loadFromProfileLabel}
              </label>
              <select
                id="synastry-profile-select"
                className="input-control input-sm"
                value={selectedProfileId}
                onChange={(e) => handleSelectSavedPartner(e.target.value)}
              >
                <option value="">{t.synastry.selectProfilePlaceholder}</option>
                {profiles.map((prof) => (
                  <option key={prof.id} value={prof.id}>
                    {prof.birth_data.name} ({prof.birth_data.date})
                  </option>
                ))}
              </select>
            </div>
          )}
        </div>

        {/* Collapsible Inline Partner Birth Form */}
        {showPartnerForm && (
          <div className="partner-inline-form">
            <h4 className="partner-form-heading">
              {t.synastry.partnerSectionTitle}
            </h4>
            <BirthLocationTimezoneFields
              birthData={partnerData}
              onChange={onChangePartner}
              compact
            />
          </div>
        )}

        {/* Orb Mode + Minor Aspects + Calculate CTA */}
        <div className="orb-toolbar">
          <div className="orb-switch-group">
            <button
              type="button"
              className={`orb-pill ${
                synastryParams.orb_mode === 'standard' ? 'active' : ''
              }`}
              onClick={() => handleOrbSwitch('standard')}
            >
              {t.synastry.orbStandardBtn}
            </button>
            <button
              type="button"
              className={`orb-pill ${
                synastryParams.orb_mode === 'tight' ? 'active-tight' : ''
              }`}
              onClick={() => handleOrbSwitch('tight')}
            >
              <Target size={14} /> {t.synastry.orbTightBtn}
            </button>
          </div>

          <div className="synastry-toolbar-right">
            <label className="checkbox-inline">
              <input
                type="checkbox"
                checked={synastryParams.include_minor_aspects}
                onChange={(e) => handleMinorToggle(e.target.checked)}
              />
              <span>{t.synastry.includeMinorLabel}</span>
            </label>
            <button
              type="button"
              className="btn-primary btn-sm"
              onClick={() => onRefresh()}
              disabled={isLoading}
            >
              {isLoading ? (
                <>
                  <Loader2 size={14} className="spin" />{' '}
                  {t.synastry.calculating}
                </>
              ) : (
                <>
                  <RefreshCw size={14} /> {t.synastry.recalcBtn}
                </>
              )}
            </button>
          </div>
        </div>
      </section>

      {error && <div className="alert-error">{error}</div>}

      {isLoading && !synastryData ? (
        <div className="loading-card">
          <Loader2 size={20} className="spin" />
          <span>{t.synastry.calculating}</span>
        </div>
      ) : synastryData ? (
        <>
          {/* Compatibility Resonance Summary */}
          <section className="card-surface synastry-summary-card">
            <div className="synastry-score-layout">
              <div className="synastry-score-badge">
                <span className="score-label">{t.synastry.scoreLabel}</span>
                <div className="score-value-row">
                  <span className="score-number">
                    {Math.round(synastryData.summary.compatibility_score)}
                  </span>
                  <span className="score-denom">{t.synastry.scoreOutOf100}</span>
                </div>
                <div className="score-bar-track">
                  <div
                    className="score-bar-fill"
                    style={{
                      width: `${Math.min(100, Math.max(5, synastryData.summary.compatibility_score))}%`,
                    }}
                  />
                </div>
              </div>

              <div className="synastry-metrics-grid">
                <div className="metric-box metric-soft">
                  <span className="metric-num">
                    {synastryData.summary.harmonious_count}
                  </span>
                  <span className="metric-lbl">
                    {t.synastry.harmoniousLabel}
                  </span>
                </div>
                <div className="metric-box metric-hard">
                  <span className="metric-num">
                    {synastryData.summary.challenging_count}
                  </span>
                  <span className="metric-lbl">
                    {t.synastry.challengingLabel}
                  </span>
                </div>
                <div className="metric-box metric-conj">
                  <span className="metric-num">
                    {synastryData.summary.conjunction_count}
                  </span>
                  <span className="metric-lbl">
                    {t.synastry.conjunctionLabel}
                  </span>
                </div>
                <div className="metric-box metric-tight">
                  <span className="metric-num">
                    {synastryData.summary.tight_aspects_count}
                  </span>
                  <span className="metric-lbl">
                    {t.synastry.tightCountLabel}
                  </span>
                </div>
              </div>
            </div>

            {synastryData.summary.element_harmony_note && (
              <div className="beginner-tooltip-box">
                <Sparkles size={16} className="icon-accent shrink-0" />
                <p>{synastryData.summary.element_harmony_note}</p>
              </div>
            )}
          </section>

          {/* Categorized Relationship Highlights */}
          <section className="card-surface">
            <div className="card-header-row">
              <h3>
                <Heart size={16} className="icon-accent" />{' '}
                {t.synastry.highlightsTitle} ({synastryData.highlights.length})
              </h3>
              <span className="helper-chip">{synastryData.orb_label_tr}</span>
            </div>

            {synastryData.highlights.length === 0 ? (
              <p className="empty-hint">{t.synastry.highlightsEmpty}</p>
            ) : (
              <div className="highlights-grid">
                {synastryData.highlights.map((hl, idx) => (
                  <article
                    key={`${hl.category}-${hl.aspect.point1_id}-${hl.aspect.point2_id}-${idx}`}
                    className={`highlight-card clickable nature-${hl.aspect.nature}`}
                    onClick={() => onSelectPlanet?.(hl.aspect.point1_id)}
                  >
                    <div className="highlight-top">
                      <span className="highlight-category-badge">
                        {renderCategoryIcon(hl.category)}
                        {t.synastry.categories[hl.category]}
                      </span>
                      <span className="orb-chip">{hl.aspect.formatted_orb}</span>
                    </div>
                    <h4 className="highlight-title">{hl.title}</h4>
                    <div className="highlight-aspect-line">
                      <span>
                        {hl.aspect.point1_symbol} {hl.aspect.point1_tr}
                      </span>
                      <span className="aspect-pill">
                        {hl.aspect.aspect_symbol} {hl.aspect.aspect_tr}
                      </span>
                      <span>
                        {hl.aspect.point2_symbol} {hl.aspect.point2_tr}
                      </span>
                    </div>
                    <p className="highlight-desc">{hl.description}</p>
                  </article>
                ))}
              </div>
            )}
          </section>

          <WhatItMeansCard
            summary={buildSynastryCompatibilitySummary(synastryData, lang)}
          />

          {/* Bidirectional House Overlays */}
          <section className="card-surface">
            <div className="card-header-row wrap-gap">
              <div>
                <h3>
                  <Orbit size={16} className="icon-accent" />{' '}
                  {t.synastry.overlaysTitle}
                </h3>
                <p className="card-subtitle">{t.synastry.overlaysSub}</p>
              </div>
              <div className="segmented-mini">
                <button
                  type="button"
                  className={overlayDirection === 'p2in1' ? 'active' : ''}
                  onClick={() => setOverlayDirection('p2in1')}
                >
                  {interpolate(t.synastry.overlayP2InP1, {
                    p1: p1Display,
                    p2: p2Display,
                  })}
                </button>
                <button
                  type="button"
                  className={overlayDirection === 'p1in2' ? 'active' : ''}
                  onClick={() => setOverlayDirection('p1in2')}
                >
                  {interpolate(t.synastry.overlayP1InP2, {
                    p1: p1Display,
                    p2: p2Display,
                  })}
                </button>
              </div>
            </div>

            <div className="table-scroll">
              <table className="astro-table">
                <thead>
                  <tr>
                    <th>{t.natal.colPlanet}</th>
                    <th>{t.natal.colSignDeg}</th>
                    <th>{t.synastry.colPartnerHouse}</th>
                    <th>{t.transits.colMotion}</th>
                  </tr>
                </thead>
                <tbody>
                  {activeOverlayList.map((p) => (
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
                          {formatHouseBadge(p.house)}
                        </span>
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

            <WhatItMeansCard
              summary={buildSynastryOverlaysSummary(synastryData, lang)}
            />
          </section>

          {/* Inter-Chart Synastry Aspects Table */}
          <section className="card-surface">
            <div className="card-header-row wrap-gap">
              <div>
                <h3>
                  {t.synastry.aspectsTitle} ({filteredInterAspects.length})
                </h3>
                <p className="card-subtitle">{t.synastry.aspectsSub}</p>
              </div>
              <div className="segmented-mini">
                <button
                  type="button"
                  className={aspectFilter === 'all' ? 'active' : ''}
                  onClick={() => setAspectFilter('all')}
                >
                  {t.synastry.filterAll}
                </button>
                <button
                  type="button"
                  className={aspectFilter === 'soft' ? 'active' : ''}
                  onClick={() => setAspectFilter('soft')}
                >
                  {t.synastry.filterSoft}
                </button>
                <button
                  type="button"
                  className={aspectFilter === 'hard' ? 'active' : ''}
                  onClick={() => setAspectFilter('hard')}
                >
                  {t.synastry.filterHard}
                </button>
                <button
                  type="button"
                  className={aspectFilter === 'tight' ? 'active' : ''}
                  onClick={() => setAspectFilter('tight')}
                >
                  {t.synastry.filterTight}
                </button>
              </div>
            </div>

            {filteredInterAspects.length === 0 ? (
              <p className="empty-hint">{t.synastry.noAspects}</p>
            ) : (
              <div className="table-scroll">
                <table className="astro-table">
                  <thead>
                    <tr>
                      <th>{p1Display}</th>
                      <th>{t.natal.colAspect}</th>
                      <th>{p2Display}</th>
                      <th>{t.natal.colOrb}</th>
                      <th>{t.natal.colNature}</th>
                    </tr>
                  </thead>
                  <tbody>
                    {filteredInterAspects.map((asp, idx) => {
                      const natureBadge = getNatureBadge(asp.nature);
                      const isSelected =
                        selectedPlanetId &&
                        (asp.point1_id === selectedPlanetId ||
                          asp.point2_id === selectedPlanetId);
                      return (
                        <tr
                          key={`${asp.point1_id}-${asp.aspect_type}-${asp.point2_id}-${idx}`}
                          className={`clickable-row ${isSelected ? 'row-selected' : ''}`}
                          title={getAspectTooltip(asp.aspect_type, lang)}
                          onClick={() => onSelectPlanet?.(asp.point1_id)}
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
                            <span className={`badge ${natureBadge.cls}`}>
                              {natureBadge.text}
                            </span>
                          </td>
                        </tr>
                      );
                    })}
                  </tbody>
                </table>
              </div>
            )}
          </section>
        </>
      ) : null}
    </div>
  );
}
