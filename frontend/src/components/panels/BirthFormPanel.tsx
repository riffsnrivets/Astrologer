import { useRef, useState } from 'react';
import {
  BookmarkPlus,
  Compass,
  Download,
  FolderOpen,
  Loader2,
  SlidersHorizontal,
  Trash2,
  Upload,
  X,
} from 'lucide-react';
import { exportAstrologFile, importAstrologFile } from '../../api/client';
import { interpolate } from '../../i18n/translations';
import { useLanguage } from '../../i18n/useLanguage';
import type { BirthDataInput, SavedProfile } from '../../types/astrology';
import { BirthLocationTimezoneFields } from './BirthLocationTimezoneFields';
import { HOUSE_SYSTEM_CODES, triggerTextDownload } from './astroTooltips';

export interface BirthFormPanelProps {
  birthData: BirthDataInput;
  onChange: (next: BirthDataInput) => void;
  onCalculate: (dataOverride?: BirthDataInput) => void;
  isCalculating: boolean;
  profiles: SavedProfile[];
  activeProfileId: string | null;
  onSelectProfile: (profile: SavedProfile) => void;
  onSaveProfile: (notes?: string) => Promise<void>;
  onDeleteProfile: (id: string) => Promise<void>;
  isSavingProfile: boolean;
  onCloseMobileDrawer?: () => void;
  onNotify?: (message: string, kind?: 'success' | 'error' | 'info') => void;
}

export function BirthFormPanel({
  birthData,
  onChange,
  onCalculate,
  isCalculating,
  profiles,
  activeProfileId,
  onSelectProfile,
  onSaveProfile,
  onDeleteProfile,
  isSavingProfile,
  onCloseMobileDrawer,
  onNotify,
}: BirthFormPanelProps) {
  const { lang, t } = useLanguage();
  const [showProfilesSection, setShowProfilesSection] = useState(true);
  const [profileNote, setProfileNote] = useState('');
  const [isImportingAs, setIsImportingAs] = useState(false);
  const [isExportingAs, setIsExportingAs] = useState(false);

  const fileInputRef = useRef<HTMLInputElement>(null);

  const handleImportAsFile = async (
    event: React.ChangeEvent<HTMLInputElement>,
  ) => {
    const file = event.target.files?.[0];
    event.target.value = '';
    if (!file) return;

    setIsImportingAs(true);
    try {
      const content = await file.text();
      const imported = await importAstrologFile(content);
      const withLang = { ...imported, lang };
      onChange(withLang);
      onCalculate(withLang);
      onNotify?.(
        interpolate(t.birthForm.importAsSuccess, { file: file.name }),
        'success',
      );
      onCloseMobileDrawer?.();
    } catch (err) {
      onNotify?.(
        err instanceof Error ? err.message : t.birthForm.importAsErr,
        'error',
      );
    } finally {
      setIsImportingAs(false);
    }
  };

  const handleExportAsFile = async () => {
    setIsExportingAs(true);
    try {
      const res = await exportAstrologFile(birthData);
      triggerTextDownload(res.filename, res.content);
      onNotify?.(
        interpolate(t.birthForm.exportAsSuccess, { file: res.filename }),
        'success',
      );
    } catch (err) {
      onNotify?.(
        err instanceof Error ? err.message : t.birthForm.exportAsErr,
        'error',
      );
    } finally {
      setIsExportingAs(false);
    }
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    onCalculate();
    onCloseMobileDrawer?.();
  };

  const handleSaveCurrentProfile = async () => {
    await onSaveProfile(profileNote.trim() || undefined);
    setProfileNote('');
  };

  return (
    <div className="birth-panel">
      <div className="sidebar-section-header">
        <div className="sidebar-title-group">
          <Compass size={18} className="icon-accent" />
          <h2>{t.birthForm.sectionTitle}</h2>
        </div>
        {onCloseMobileDrawer && (
          <button
            type="button"
            className="btn-icon-ghost mobile-only"
            onClick={onCloseMobileDrawer}
            aria-label={t.birthForm.closePanel}
          >
            <X size={18} />
          </button>
        )}
      </div>

      <form className="birth-form" onSubmit={handleSubmit}>
        <BirthLocationTimezoneFields birthData={birthData} onChange={onChange} />

        {/* House System & Node Settings */}
        <div className="form-grid-2">
          <div className="form-field">
            <label htmlFor="house-system" className="form-label">
              <SlidersHorizontal size={14} /> {t.birthForm.houseSystemLabel}
            </label>
            <select
              id="house-system"
              className="input-control"
              value={birthData.house_system}
              onChange={(e) =>
                onChange({ ...birthData, house_system: e.target.value })
              }
            >
              {HOUSE_SYSTEM_CODES.map((code) => (
                <option key={code} value={code}>
                  {t.houseSystems[code]?.label ?? code}
                </option>
              ))}
            </select>
          </div>

          <div className="form-field">
            <span className="form-label">{t.birthForm.nodeLabel}</span>
            <div
              className="segmented-mini"
              role="group"
              aria-label={t.birthForm.nodeLabel}
            >
              <button
                type="button"
                className={!birthData.true_node ? 'active' : ''}
                onClick={() => onChange({ ...birthData, true_node: false })}
                title={t.birthForm.nodeMeanTitle}
              >
                {t.birthForm.nodeMean}
              </button>
              <button
                type="button"
                className={birthData.true_node ? 'active' : ''}
                onClick={() => onChange({ ...birthData, true_node: true })}
                title={t.birthForm.nodeTrueTitle}
              >
                {t.birthForm.nodeTrue}
              </button>
            </div>
          </div>
        </div>

        <button
          type="submit"
          className="btn-primary btn-full"
          disabled={isCalculating}
        >
          {isCalculating ? (
            <>
              <Loader2 size={16} className="spin" /> {t.birthForm.calculatingBtn}
            </>
          ) : (
            <>
              <Compass size={16} /> {t.birthForm.calculateBtn}
            </>
          )}
        </button>
      </form>

      {/* Astrolog .as Import / Export */}
      <div className="astro-io-bar">
        <input
          ref={fileInputRef}
          type="file"
          accept=".as,.dat,.txt"
          className="sr-only"
          onChange={handleImportAsFile}
        />
        <button
          type="button"
          className="btn-secondary btn-sm"
          onClick={() => fileInputRef.current?.click()}
          disabled={isImportingAs}
          title={t.birthForm.importAs}
        >
          {isImportingAs ? (
            <Loader2 size={14} className="spin" />
          ) : (
            <Upload size={14} />
          )}
          {t.birthForm.importAs}
        </button>
        <button
          type="button"
          className="btn-secondary btn-sm"
          onClick={handleExportAsFile}
          disabled={isExportingAs}
          title={t.birthForm.exportAs}
        >
          {isExportingAs ? (
            <Loader2 size={14} className="spin" />
          ) : (
            <Download size={14} />
          )}
          {t.birthForm.exportAs}
        </button>
      </div>

      {/* Saved Profiles Drawer */}
      <div className="profiles-section">
        <button
          type="button"
          className="profiles-toggle-header"
          onClick={() => setShowProfilesSection((v) => !v)}
        >
          <span className="profiles-toggle-title">
            <FolderOpen size={15} /> {t.birthForm.savedChartsTitle} (
            {profiles.length})
          </span>
          <span className="profiles-chevron">
            {showProfilesSection ? t.birthForm.hide : t.birthForm.show}
          </span>
        </button>

        {showProfilesSection && (
          <div className="profiles-body">
            <div className="save-profile-box">
              <input
                type="text"
                className="input-control input-sm"
                placeholder={t.birthForm.notePlaceholder}
                value={profileNote}
                onChange={(e) => setProfileNote(e.target.value)}
              />
              <button
                type="button"
                className="btn-accent-soft btn-sm"
                onClick={handleSaveCurrentProfile}
                disabled={isSavingProfile}
              >
                {isSavingProfile ? (
                  <Loader2 size={14} className="spin" />
                ) : (
                  <BookmarkPlus size={14} />
                )}
                {t.birthForm.saveBtn}
              </button>
            </div>

            {profiles.length === 0 ? (
              <p className="empty-hint">{t.birthForm.noSavedCharts}</p>
            ) : (
              <ul className="profiles-list">
                {profiles.map((prof) => {
                  const isActive = prof.id === activeProfileId;
                  return (
                    <li
                      key={prof.id}
                      className={`profile-item ${isActive ? 'active' : ''}`}
                    >
                      <button
                        type="button"
                        className="profile-select-btn"
                        onClick={() => {
                          onSelectProfile(prof);
                          onCloseMobileDrawer?.();
                        }}
                      >
                        <span className="profile-name">
                          {prof.birth_data.name}
                        </span>
                        <span className="profile-meta">
                          {prof.birth_data.date} • {prof.birth_data.time} •{' '}
                          {prof.birth_data.location_name}
                        </span>
                        {prof.notes && (
                          <span className="profile-note">{prof.notes}</span>
                        )}
                      </button>
                      <button
                        type="button"
                        className="btn-icon-danger"
                        onClick={() => onDeleteProfile(prof.id)}
                        aria-label={`${prof.birth_data.name} - ${t.birthForm.deleteChartLabel}`}
                        title={t.birthForm.deleteChartLabel}
                      >
                        <Trash2 size={14} />
                      </button>
                    </li>
                  );
                })}
              </ul>
            )}
          </div>
        )}
      </div>
    </div>
  );
}
