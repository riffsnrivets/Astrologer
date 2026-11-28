import { useCallback, useEffect, useMemo, useState } from 'react';
import {
  Bot,
  ChevronDown,
  ChevronRight,
  FilePlus2,
  Folder,
  FolderOpen,
  FolderSearch,
  Heart,
  Loader2,
  RefreshCw,
  Search,
  User,
  X,
} from 'lucide-react';
import {
  deleteReading,
  getSavedReading,
  saveReading,
  scanExternalFolder,
} from '../../api/client';
import { interpolate } from '../../i18n/translations';
import { useLanguage } from '../../i18n/useLanguage';
import type {
  BirthDataInput,
  ExternalChartFileItem,
  SavedProfile,
  SavedReadingDetail,
  SavedReadingItem,
} from '../../types/astrology';
import { ReadingViewerModal } from './ReadingViewerModal';

export interface ExplorerPanelProps {
  currentBirthName: string;
  profiles: SavedProfile[];
  activeProfileId: string | null;
  savedReadings: SavedReadingItem[];
  onRefreshReadings: () => Promise<void>;
  onLoadAsPerson1: (birthData: BirthDataInput, profileId?: string) => void;
  onLoadAsPerson2: (birthData: BirthDataInput) => void;
  onCloseMobileDrawer?: () => void;
  onNotify?: (message: string, kind?: 'success' | 'error' | 'info') => void;
}

function normalizeNameKey(raw: string): string {
  return raw.trim().toLowerCase();
}

export function ExplorerPanel({
  currentBirthName,
  profiles,
  activeProfileId,
  savedReadings,
  onRefreshReadings,
  onLoadAsPerson1,
  onLoadAsPerson2,
  onCloseMobileDrawer,
  onNotify,
}: ExplorerPanelProps) {
  const { lang, t } = useLanguage();

  const [searchQuery, setSearchQuery] = useState('');

  // Section 1: External .as folder state
  const [folderPath, setFolderPath] = useState<string>('');
  const [showFolderEditor, setShowFolderEditor] = useState(false);
  const [folderExists, setFolderExists] = useState(true);
  const [externalCharts, setExternalCharts] = useState<ExternalChartFileItem[]>([]);
  const [isScanningFolder, setIsScanningFolder] = useState(true);
  const [folderError, setFolderError] = useState<string | null>(null);

  // Section 2: Expandable person folders & reading modals
  const [expandedFolders, setExpandedFolders] = useState<Record<string, boolean>>({
    __other__: true,
  });
  const [viewerReading, setViewerReading] = useState<SavedReadingDetail | null>(
    null,
  );
  const [isLoadingReading, setIsLoadingReading] = useState(false);

  // Manual "+ Yorum Ekle / Yapıştır" composer
  const [showAddReading, setShowAddReading] = useState(false);
  const [newTitle, setNewTitle] = useState('');
  const [newProfileName, setNewProfileName] = useState(currentBirthName);
  const [newSourceAi, setNewSourceAi] = useState('Gemini');
  const [newContent, setNewContent] = useState('');
  const [isSavingManual, setIsSavingManual] = useState(false);

  const runFolderScan = useCallback(
    async (pathOverride?: string | null) => {
      setIsScanningFolder(true);
      setFolderError(null);
      try {
        const res = await scanExternalFolder(
          pathOverride !== undefined ? pathOverride : folderPath || null,
        );
        setFolderPath(res.folder_path);
        setFolderExists(res.exists);
        setExternalCharts(res.charts);
      } catch (err) {
        setFolderError(
          err instanceof Error ? err.message : t.explorer.folderNotFound,
        );
      } finally {
        setIsScanningFolder(false);
      }
    },
    [folderPath, t.explorer.folderNotFound],
  );

  // Auto-scan external folder on mount
  useEffect(() => {
    const controller = new AbortController();
    scanExternalFolder(null, controller.signal)
      .then((res) => {
        setFolderPath(res.folder_path);
        setFolderExists(res.exists);
        setExternalCharts(res.charts);
      })
      .catch((err) => {
        if (err instanceof DOMException && err.name === 'AbortError') return;
        setFolderError(
          err instanceof Error ? err.message : t.explorer.folderNotFound,
        );
      })
      .finally(() => {
        if (!controller.signal.aborted) {
          setIsScanningFolder(false);
        }
      });

    return () => controller.abort();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const queryLower = searchQuery.trim().toLowerCase();

  const filteredExternalCharts = useMemo(() => {
    if (!queryLower) return externalCharts;
    return externalCharts.filter(
      (c) =>
        c.name.toLowerCase().includes(queryLower) ||
        c.location_name.toLowerCase().includes(queryLower) ||
        c.date.includes(queryLower) ||
        c.filename.toLowerCase().includes(queryLower),
    );
  }, [externalCharts, queryLower]);

  // Group saved readings under matching profile names + "__other__" bucket
  const { profileGroups, orphanReadings } = useMemo(() => {
    const byProfileKey = new Map<string, SavedReadingItem[]>();
    const profileKeySet = new Set(
      profiles.map((p) => normalizeNameKey(p.birth_data.name)),
    );
    const orphans: SavedReadingItem[] = [];

    for (const r of savedReadings) {
      const key = normalizeNameKey(r.profile_name);
      if (profileKeySet.has(key)) {
        const list = byProfileKey.get(key) ?? [];
        list.push(r);
        byProfileKey.set(key, list);
      } else {
        orphans.push(r);
      }
    }

    const groups = profiles
      .map((prof) => {
        const key = normalizeNameKey(prof.birth_data.name);
        const readings = byProfileKey.get(key) ?? [];
        const filteredReadings = queryLower
          ? readings.filter(
              (r) =>
                r.title.toLowerCase().includes(queryLower) ||
                r.preview_snippet.toLowerCase().includes(queryLower) ||
                r.source_ai.toLowerCase().includes(queryLower),
            )
          : readings;
        const profileMatches =
          !queryLower ||
          prof.birth_data.name.toLowerCase().includes(queryLower) ||
          prof.birth_data.location_name.toLowerCase().includes(queryLower) ||
          filteredReadings.length > 0;

        return {
          profile: prof,
          readings: filteredReadings,
          visible: profileMatches,
        };
      })
      .filter((g) => g.visible);

    const filteredOrphans = queryLower
      ? orphans.filter(
          (r) =>
            r.title.toLowerCase().includes(queryLower) ||
            r.profile_name.toLowerCase().includes(queryLower) ||
            r.preview_snippet.toLowerCase().includes(queryLower),
        )
      : orphans;

    return { profileGroups: groups, orphanReadings: filteredOrphans };
  }, [profiles, savedReadings, queryLower]);

  const toggleFolder = (key: string) => {
    setExpandedFolders((prev) => ({
      ...prev,
      [key]: !(prev[key] ?? true),
    }));
  };

  const handleOpenReading = async (id: string) => {
    setIsLoadingReading(true);
    try {
      const detail = await getSavedReading(id);
      setViewerReading(detail);
    } catch (err) {
      onNotify?.(
        err instanceof Error ? err.message : t.explorer.readingLoadErr,
        'error',
      );
    } finally {
      setIsLoadingReading(false);
    }
  };

  const handleDeleteReading = async (id: string) => {
    try {
      await deleteReading(id);
      await onRefreshReadings();
      onNotify?.(t.explorer.readingDeletedToast, 'info');
    } catch (err) {
      onNotify?.(
        err instanceof Error ? err.message : t.explorer.readingLoadErr,
        'error',
      );
    }
  };

  const handleOpenAddModal = () => {
    setNewProfileName(currentBirthName);
    setNewTitle('');
    setNewContent('');
    setShowAddReading(true);
  };

  const handleSaveManualReading = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!newTitle.trim() || !newContent.trim()) return;
    setIsSavingManual(true);
    try {
      await saveReading({
        profile_name: newProfileName.trim() || currentBirthName,
        title: newTitle.trim(),
        content_markdown: newContent.trim(),
        source_ai: newSourceAi.trim() || 'Gemini',
        focus_mode: 'general',
        lang,
      });
      await onRefreshReadings();
      setShowAddReading(false);
      onNotify?.(
        interpolate(t.explorer.readingSavedToast, { title: newTitle.trim() }),
        'success',
      );
    } catch (err) {
      onNotify?.(
        err instanceof Error ? err.message : t.explorer.readingLoadErr,
        'error',
      );
    } finally {
      setIsSavingManual(false);
    }
  };

  return (
    <div className="explorer-panel">
      {/* Search Filter Bar */}
      <div className="input-with-icon explorer-search-wrap">
        <Search size={14} className="input-leading-icon" />
        <input
          type="text"
          className="input-control input-sm input-with-leading"
          placeholder={t.explorer.searchPlaceholder}
          value={searchQuery}
          onChange={(e) => setSearchQuery(e.target.value)}
        />
        {searchQuery && (
          <button
            type="button"
            className="input-clear-btn"
            onClick={() => setSearchQuery('')}
            aria-label="Clear"
          >
            <X size={13} />
          </button>
        )}
      </div>

      {/* Section 1: External .as Folder Explorer */}
      <section className="explorer-section">
        <div className="explorer-section-header">
          <span className="explorer-section-title">
            <FolderSearch size={15} className="icon-accent" />
            {t.explorer.externalFolderTitle} ({filteredExternalCharts.length})
          </span>
          <div className="explorer-header-actions">
            <button
              type="button"
              className="link-btn"
              onClick={() => setShowFolderEditor((v) => !v)}
            >
              {showFolderEditor
                ? t.explorer.hideFolderPath
                : t.explorer.editFolderPath}
            </button>
            <button
              type="button"
              className="btn-icon-xs"
              onClick={() => void runFolderScan()}
              disabled={isScanningFolder}
              title={t.explorer.refreshFolder}
            >
              <RefreshCw
                size={13}
                className={isScanningFolder ? 'spin' : ''}
              />
            </button>
          </div>
        </div>

        {showFolderEditor && (
          <div className="folder-path-editor">
            <input
              type="text"
              className="input-control input-sm"
              value={folderPath}
              onChange={(e) => setFolderPath(e.target.value)}
              placeholder={t.explorer.folderPathPlaceholder}
            />
            <button
              type="button"
              className="btn-accent-soft btn-sm"
              onClick={() => void runFolderScan(folderPath)}
              disabled={isScanningFolder}
            >
              {t.explorer.refreshFolder}
            </button>
          </div>
        )}

        {isScanningFolder && externalCharts.length === 0 ? (
          <div className="explorer-status-row">
            <Loader2 size={14} className="spin" />
            <span>{t.explorer.scanningFolder}</span>
          </div>
        ) : folderError ? (
          <p className="empty-hint error-text">{folderError}</p>
        ) : !folderExists ? (
          <p className="empty-hint">{t.explorer.folderNotFound}</p>
        ) : filteredExternalCharts.length === 0 ? (
          <p className="empty-hint">
            {queryLower ? t.explorer.noMatchesFilter : t.explorer.folderEmpty}
          </p>
        ) : (
          <ul className="explorer-chart-list">
            {filteredExternalCharts.map((item) => (
              <li key={item.path} className="explorer-chart-item">
                <button
                  type="button"
                  className="explorer-chart-main-btn"
                  title={t.explorer.loadAsPerson1Hint}
                  onClick={() => {
                    onLoadAsPerson1(item.birth_data);
                    onNotify?.(
                      interpolate(t.explorer.loadedPerson1Toast, {
                        name: item.name,
                      }),
                      'info',
                    );
                    onCloseMobileDrawer?.();
                  }}
                >
                  <span className="explorer-chart-name">{item.name}</span>
                  <span className="explorer-chart-meta">
                    {item.date} {item.time} • {item.location_name}
                  </span>
                </button>
                <button
                  type="button"
                  className="btn-partner-mini"
                  title={t.explorer.loadAsPartnerBtn}
                  onClick={() => {
                    onLoadAsPerson2(item.birth_data);
                    onNotify?.(
                      interpolate(t.explorer.loadedPartnerToast, {
                        name: item.name,
                      }),
                      'info',
                    );
                    onCloseMobileDrawer?.();
                  }}
                >
                  <Heart size={11} />
                  <span>{t.explorer.loadAsPartnerBtn.replace('♥ ', '')}</span>
                </button>
              </li>
            ))}
          </ul>
        )}
      </section>

      {/* Section 2: Saved Profiles & AI Readings Archive Tree */}
      <section className="explorer-section">
        <div className="explorer-section-header">
          <span className="explorer-section-title">
            <FolderOpen size={15} className="icon-accent" />
            {t.explorer.profilesTreeTitle} ({savedReadings.length})
          </span>
        </div>

        <button
          type="button"
          className="btn-accent-soft btn-sm btn-full"
          onClick={handleOpenAddModal}
        >
          <FilePlus2 size={14} /> {t.explorer.addReadingBtn}
        </button>

        <div className="tree-container">
          {profileGroups.map(({ profile, readings }) => {
            const isExpanded = expandedFolders[profile.id] ?? true;
            const isActive = profile.id === activeProfileId;
            return (
              <div
                key={profile.id}
                className={`tree-folder ${isActive ? 'active-person' : ''}`}
              >
                <div className="tree-folder-row">
                  <button
                    type="button"
                    className="tree-expand-btn"
                    onClick={() => toggleFolder(profile.id)}
                    aria-expanded={isExpanded}
                  >
                    {isExpanded ? (
                      <ChevronDown size={14} />
                    ) : (
                      <ChevronRight size={14} />
                    )}
                    {isExpanded ? (
                      <FolderOpen size={14} className="icon-accent" />
                    ) : (
                      <Folder size={14} className="icon-accent" />
                    )}
                  </button>

                  <button
                    type="button"
                    className="tree-person-btn"
                    onClick={() => {
                      onLoadAsPerson1(profile.birth_data, profile.id);
                      onCloseMobileDrawer?.();
                    }}
                  >
                    <span className="tree-person-name">
                      {profile.birth_data.name}
                    </span>
                    <span className="tree-person-meta">
                      {profile.birth_data.date} • {readings.length} AI
                    </span>
                  </button>

                  <button
                    type="button"
                    className="btn-partner-mini"
                    onClick={() => {
                      onLoadAsPerson2(profile.birth_data);
                      onNotify?.(
                        interpolate(t.explorer.loadedPartnerToast, {
                          name: profile.birth_data.name,
                        }),
                        'info',
                      );
                      onCloseMobileDrawer?.();
                    }}
                  >
                    {t.explorer.loadAsPartnerBtn}
                  </button>
                </div>

                {isExpanded && (
                  <div className="tree-children">
                    {readings.length === 0 ? (
                      <span className="tree-empty-node">
                        {t.explorer.noReadingsInFolder}
                      </span>
                    ) : (
                      readings.map((r) => (
                        <button
                          key={r.id}
                          type="button"
                          className="tree-reading-node"
                          onClick={() => void handleOpenReading(r.id)}
                        >
                          <Bot size={13} className="icon-accent shrink-0" />
                          <div className="tree-reading-text">
                            <span className="tree-reading-title">{r.title}</span>
                            <span className="tree-reading-sub">
                              {r.source_ai} •{' '}
                              {new Date(r.created_at).toLocaleDateString(
                                lang === 'tr'
                                  ? 'tr-TR'
                                  : lang === 'fr'
                                    ? 'fr-FR'
                                    : 'en-US',
                              )}
                            </span>
                          </div>
                        </button>
                      ))
                    )}
                  </div>
                )}
              </div>
            );
          })}

          {/* Other / General Readings Folder */}
          {orphanReadings.length > 0 && (
            <div className="tree-folder">
              <div className="tree-folder-row">
                <button
                  type="button"
                  className="tree-expand-btn tree-other-btn"
                  onClick={() => toggleFolder('__other__')}
                >
                  {(expandedFolders.__other__ ?? true) ? (
                    <ChevronDown size={14} />
                  ) : (
                    <ChevronRight size={14} />
                  )}
                  <Folder size={14} className="icon-accent" />
                  <span className="tree-person-name">
                    {t.explorer.otherGeneralGroup} ({orphanReadings.length})
                  </span>
                </button>
              </div>

              {(expandedFolders.__other__ ?? true) && (
                <div className="tree-children">
                  {orphanReadings.map((r) => (
                    <button
                      key={r.id}
                      type="button"
                      className="tree-reading-node"
                      onClick={() => void handleOpenReading(r.id)}
                    >
                      <Bot size={13} className="icon-accent shrink-0" />
                      <div className="tree-reading-text">
                        <span className="tree-reading-title">{r.title}</span>
                        <span className="tree-reading-sub">
                          <User size={10} /> {r.profile_name} • {r.source_ai}
                        </span>
                      </div>
                    </button>
                  ))}
                </div>
              )}
            </div>
          )}

          {profileGroups.length === 0 && orphanReadings.length === 0 && (
            <p className="empty-hint">
              {queryLower
                ? t.explorer.noMatchesFilter
                : t.explorer.noReadingsInFolder}
            </p>
          )}
        </div>
      </section>

      {/* Manual Save Reading Modal */}
      {showAddReading && (
        <div
          className="modal-backdrop"
          role="dialog"
          aria-modal="true"
          onClick={() => setShowAddReading(false)}
        >
          <div className="modal-card" onClick={(e) => e.stopPropagation()}>
            <div className="modal-header">
              <h2 className="modal-title">{t.explorer.addReadingTitle}</h2>
              <button
                type="button"
                className="btn-icon-ghost"
                onClick={() => setShowAddReading(false)}
              >
                <X size={18} />
              </button>
            </div>
            <form className="modal-form" onSubmit={handleSaveManualReading}>
              <div className="form-grid-2">
                <div className="form-field">
                  <label htmlFor="manual-read-profile" className="form-label-sm">
                    {t.explorer.readingProfileLabel}
                  </label>
                  <input
                    id="manual-read-profile"
                    type="text"
                    className="input-control input-sm"
                    value={newProfileName}
                    onChange={(e) => setNewProfileName(e.target.value)}
                    required
                  />
                </div>
                <div className="form-field">
                  <label htmlFor="manual-read-ai" className="form-label-sm">
                    {t.explorer.readingSourceAiLabel}
                  </label>
                  <select
                    id="manual-read-ai"
                    className="input-control input-sm"
                    value={newSourceAi}
                    onChange={(e) => setNewSourceAi(e.target.value)}
                  >
                    <option value="Gemini">Gemini</option>
                    <option value="ChatGPT">ChatGPT</option>
                    <option value="Claude">Claude</option>
                    <option value="Not / Manuel">Not / Manuel</option>
                  </select>
                </div>
              </div>

              <div className="form-field">
                <label htmlFor="manual-read-title" className="form-label-sm">
                  {t.explorer.readingTitleLabel}
                </label>
                <input
                  id="manual-read-title"
                  type="text"
                  className="input-control input-sm"
                  placeholder={t.explorer.readingTitlePlaceholder}
                  value={newTitle}
                  onChange={(e) => setNewTitle(e.target.value)}
                  required
                />
              </div>

              <div className="form-field">
                <label htmlFor="manual-read-content" className="form-label-sm">
                  {t.explorer.readingContentLabel}
                </label>
                <textarea
                  id="manual-read-content"
                  rows={7}
                  className="input-control textarea-control"
                  placeholder={t.explorer.readingContentPlaceholder}
                  value={newContent}
                  onChange={(e) => setNewContent(e.target.value)}
                  required
                />
              </div>

              <div className="modal-footer">
                <button
                  type="button"
                  className="btn-secondary btn-sm"
                  onClick={() => setShowAddReading(false)}
                >
                  {t.explorer.cancelBtn}
                </button>
                <button
                  type="submit"
                  className="btn-primary btn-sm"
                  disabled={isSavingManual}
                >
                  {isSavingManual && <Loader2 size={14} className="spin" />}
                  {t.explorer.saveReadingBtn}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* Saved Reading Viewer Modal */}
      <ReadingViewerModal
        reading={viewerReading}
        isLoading={isLoadingReading}
        onClose={() => setViewerReading(null)}
        onDelete={handleDeleteReading}
        onNotify={onNotify}
      />
    </div>
  );
}
