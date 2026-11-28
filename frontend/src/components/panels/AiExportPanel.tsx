import { useCallback, useEffect, useState } from 'react';
import {
  BookmarkCheck,
  Bot,
  Check,
  Copy,
  Download,
  FileText,
  Loader2,
  RefreshCw,
  Rocket,
  Sparkles,
} from 'lucide-react';
import {
  askGeminiDesktop,
  controlDesktopBrowser,
  exportMarkdown,
} from '../../api/client';
import { interpolate } from '../../i18n/translations';
import { useLanguage } from '../../i18n/useLanguage';
import type {
  BirthDataInput,
  FocusMode,
  MarkdownExportResponse,
  TargetAiProvider,
} from '../../types/astrology';
import { FOCUS_MODE_CODES, triggerTextDownload } from './astroTooltips';

const AUTO_SEND_STORAGE_KEY = 'astrologer_lite_auto_send';

function readStoredAutoSend(): boolean {
  try {
    return window.localStorage.getItem(AUTO_SEND_STORAGE_KEY) !== 'false';
  } catch {
    return true;
  }
}

export interface AiExportPanelProps {
  birthData: BirthDataInput;
  partnerData: BirthDataInput;
  activeTransitDate: string;
  activeProgressionDate: string;
  isDesktopMode?: boolean;
  onDispatched?: () => Promise<void> | void;
  onCapturedResponse?: () => Promise<void> | void;
  onNotify?: (message: string, kind?: 'success' | 'error' | 'info') => void;
}

export function AiExportPanel({
  birthData,
  partnerData,
  activeTransitDate,
  activeProgressionDate,
  isDesktopMode = false,
  onDispatched,
  onCapturedResponse,
  onNotify,
}: AiExportPanelProps) {
  const { lang, t } = useLanguage();

  const [focusMode, setFocusMode] = useState<FocusMode>('general');
  const [includeTransits, setIncludeTransits] = useState(true);
  const [includeProgressions, setIncludeProgressions] = useState(true);
  const [includeSynastry, setIncludeSynastry] = useState(false);
  const [customQuestion, setCustomQuestion] = useState('');

  const [targetAi, setTargetAi] = useState<TargetAiProvider>('gemini');
  const [autoSend, setAutoSend] = useState<boolean>(readStoredAutoSend);
  const [isDispatching, setIsDispatching] = useState(false);
  const [isCapturing, setIsCapturing] = useState(false);

  const [exportData, setExportData] = useState<MarkdownExportResponse | null>(
    null,
  );
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [copiedType, setCopiedType] = useState<'all' | 'prompt' | null>(null);

  const shouldSendSynastry = includeSynastry || focusMode === 'synastry';

  const generatePackage = useCallback(async () => {
    setIsLoading(true);
    setError(null);
    try {
      const res = await exportMarkdown({
        natal: { ...birthData, lang },
        focus_mode: focusMode,
        include_transits: includeTransits,
        transit_date: includeTransits ? activeTransitDate : null,
        include_progressions: includeProgressions,
        progression_date: includeProgressions ? activeProgressionDate : null,
        include_synastry: shouldSendSynastry,
        partner: shouldSendSynastry ? { ...partnerData, lang } : null,
        custom_question: customQuestion.trim() || null,
        lang,
      });
      setExportData(res);
    } catch (err) {
      setError(err instanceof Error ? err.message : t.aiExport.errorFallback);
    } finally {
      setIsLoading(false);
    }
  }, [
    birthData,
    partnerData,
    lang,
    focusMode,
    includeTransits,
    activeTransitDate,
    includeProgressions,
    activeProgressionDate,
    shouldSendSynastry,
    customQuestion,
    t.aiExport.errorFallback,
  ]);

  useEffect(() => {
    const timer = window.setTimeout(() => {
      void generatePackage();
    }, 280);
    return () => window.clearTimeout(timer);
  }, [generatePackage]);

  const handleSelectFocusMode = (mode: FocusMode) => {
    setFocusMode(mode);
    if (mode === 'synastry') {
      setIncludeSynastry(true);
    }
  };

  const handleToggleAutoSend = (checked: boolean) => {
    setAutoSend(checked);
    try {
      window.localStorage.setItem(AUTO_SEND_STORAGE_KEY, String(checked));
    } catch {
      // Ignore storage errors
    }
  };

  const copyToClipboard = async (
    text: string,
    kind: 'all' | 'prompt',
    label: string,
  ) => {
    try {
      await navigator.clipboard.writeText(text);
      setCopiedType(kind);
      onNotify?.(`${label} ✓`, 'success');
      window.setTimeout(() => setCopiedType(null), 2200);
    } catch {
      onNotify?.(t.aiExport.clipboardBlocked, 'error');
    }
  };

  const handleDownloadMd = () => {
    if (!exportData) return;
    triggerTextDownload(
      exportData.filename,
      exportData.markdown,
      'text/markdown;charset=utf-8',
    );
    onNotify?.(
      interpolate(t.aiExport.mdDownloaded, { file: exportData.filename }),
      'success',
    );
  };

  const handleDispatchToGeminiExplorer = async () => {
    setIsDispatching(true);
    try {
      const res = await askGeminiDesktop({
        natal: { ...birthData, lang },
        focus_mode: focusMode,
        include_transits: includeTransits,
        transit_date: includeTransits ? activeTransitDate : null,
        include_progressions: includeProgressions,
        progression_date: includeProgressions ? activeProgressionDate : null,
        include_synastry: shouldSendSynastry,
        partner: shouldSendSynastry ? { ...partnerData, lang } : null,
        custom_question: customQuestion.trim() || null,
        lang,
        auto_send: autoSend,
        target_ai: targetAi,
      });

      try {
        await navigator.clipboard.writeText(res.prompt_text);
      } catch {
        // Ignore clipboard errors
      }

      const aiName =
        targetAi === 'chatgpt'
          ? 'ChatGPT'
          : targetAi === 'claude'
            ? 'Claude'
            : 'Gemini';

      if (res.dispatched_to_embedded_browser) {
        await onDispatched?.();
        onNotify?.(t.geminiBridge.dispatchedToast, 'success');
      } else {
        window.open(res.target_url, '_blank', 'noopener,noreferrer');
        onNotify?.(
          interpolate(t.geminiBridge.openedWebToast, { ai: aiName }),
          'success',
        );
      }
    } catch (err) {
      onNotify?.(
        err instanceof Error ? err.message : t.aiExport.errorFallback,
        'error',
      );
    } finally {
      setIsDispatching(false);
    }
  };

  const handleCaptureResponse = async () => {
    setIsCapturing(true);
    try {
      const focusLabel = t.focusModes[focusMode]?.label ?? focusMode;
      await controlDesktopBrowser({
        action: 'capture_last_response',
        profile_name: birthData.name,
        title: `${birthData.name} — ${focusLabel}`,
        focus_mode: focusMode,
        lang,
      });
      await onCapturedResponse?.();
      onNotify?.(t.geminiBridge.responseSavedToast, 'success');
    } catch (err) {
      onNotify?.(
        err instanceof Error ? err.message : t.geminiBridge.responseSaveErr,
        'error',
      );
    } finally {
      setIsCapturing(false);
    }
  };

  const activeFocusDesc = t.focusModes[focusMode]?.desc ?? '';
  const localeFormat =
    lang === 'tr' ? 'tr-TR' : lang === 'fr' ? 'fr-FR' : 'en-US';
  const aiLabel =
    targetAi === 'chatgpt'
      ? 'ChatGPT'
      : targetAi === 'claude'
        ? 'Claude'
        : 'Gemini';

  return (
    <div className="panel-stack">
      {/* Configuration Card */}
      <section className="card-surface">
        <div className="card-header-row wrap-gap">
          <div>
            <h3>
              <FileText size={16} className="icon-accent" /> {t.aiExport.title}
            </h3>
            <p className="card-subtitle">{t.aiExport.subtitle}</p>
          </div>
          <button
            type="button"
            className="btn-xs-outline"
            onClick={() => void generatePackage()}
            disabled={isLoading}
          >
            {isLoading ? (
              <Loader2 size={13} className="spin" />
            ) : (
              <RefreshCw size={13} />
            )}
            {t.aiExport.refreshBtn}
          </button>
        </div>

        <div
          className="focus-grid"
          role="radiogroup"
          aria-label={t.aiExport.title}
        >
          {FOCUS_MODE_CODES.map((code) => {
            const active = focusMode === code;
            return (
              <button
                key={code}
                type="button"
                role="radio"
                aria-checked={active}
                className={`focus-card ${active ? 'active' : ''}`}
                onClick={() => handleSelectFocusMode(code)}
              >
                <span className="focus-card-title">
                  {t.focusModes[code].label}
                </span>
              </button>
            );
          })}
        </div>

        <p className="focus-desc-note">{activeFocusDesc}</p>

        <div className="scan-checkbox-row">
          <label className="checkbox-inline">
            <input
              type="checkbox"
              checked={includeTransits}
              onChange={(e) => setIncludeTransits(e.target.checked)}
            />
            <span>
              {t.aiExport.includeTransits} ({activeTransitDate})
            </span>
          </label>
          <label className="checkbox-inline">
            <input
              type="checkbox"
              checked={includeProgressions}
              onChange={(e) => setIncludeProgressions(e.target.checked)}
            />
            <span>
              {t.aiExport.includeProgressions} ({activeProgressionDate})
            </span>
          </label>
          <label className="checkbox-inline">
            <input
              type="checkbox"
              checked={shouldSendSynastry}
              onChange={(e) => setIncludeSynastry(e.target.checked)}
            />
            <span>
              {t.aiExport.includeSynastry} ({partnerData.name})
            </span>
          </label>
        </div>

        <div className="form-field">
          <label htmlFor="ai-custom-q" className="form-label-sm">
            {t.aiExport.customQuestionLabel}
          </label>
          <textarea
            id="ai-custom-q"
            rows={2}
            className="input-control textarea-control"
            value={customQuestion}
            onChange={(e) => setCustomQuestion(e.target.value)}
            placeholder={t.aiExport.customQuestionPlaceholder}
          />
        </div>

        {/* 3 Clear Action Buttons */}
        <div className="export-actions-bar">
          <button
            type="button"
            className="btn-primary"
            disabled={!exportData || isLoading}
            onClick={() =>
              exportData &&
              void copyToClipboard(
                exportData.markdown,
                'all',
                t.aiExport.copyAllLabel,
              )
            }
          >
            {copiedType === 'all' ? <Check size={15} /> : <Copy size={15} />}
            {copiedType === 'all'
              ? t.aiExport.copiedAllBtn
              : t.aiExport.copyAllBtn}
          </button>

          <button
            type="button"
            className="btn-accent-soft"
            disabled={!exportData || isLoading}
            onClick={() =>
              exportData &&
              void copyToClipboard(
                exportData.ai_prompt_only,
                'prompt',
                t.aiExport.copyPromptLabel,
              )
            }
          >
            {copiedType === 'prompt' ? (
              <Check size={15} />
            ) : (
              <Sparkles size={15} />
            )}
            {copiedType === 'prompt'
              ? t.aiExport.copiedPromptBtn
              : t.aiExport.copyPromptBtn}
          </button>

          <button
            type="button"
            className="btn-secondary"
            disabled={!exportData || isLoading}
            onClick={handleDownloadMd}
          >
            <Download size={15} /> {t.aiExport.downloadMdBtn}
          </button>
        </div>
      </section>

      {/* ACTIVE Phase 2 Gemini Explorer Action Bar */}
      <section className="phase2-bridge-card">
        <div className="phase2-active-stack">
          <div className="phase2-title-group">
            <div className="phase2-icon-wrap">
              <Bot size={20} />
            </div>
            <div>
              <div className="phase2-badge-row">
                <h4>{t.geminiBridge.activeBridgeTitle}</h4>
                <span className="phase2-pill">
                  {t.geminiBridge.activeBridgeBadge}
                </span>
              </div>
              <p className="phase2-desc">
                {isDesktopMode
                  ? t.geminiBridge.activeBridgeDescDesktop
                  : t.geminiBridge.activeBridgeDescWeb}
              </p>
            </div>
          </div>

          <div className="phase2-controls-row">
            <div className="segmented-mini">
              <button
                type="button"
                className={targetAi === 'gemini' ? 'active' : ''}
                onClick={() => setTargetAi('gemini')}
              >
                Gemini
              </button>
              <button
                type="button"
                className={targetAi === 'chatgpt' ? 'active' : ''}
                onClick={() => setTargetAi('chatgpt')}
              >
                ChatGPT
              </button>
              <button
                type="button"
                className={targetAi === 'claude' ? 'active' : ''}
                onClick={() => setTargetAi('claude')}
              >
                Claude
              </button>
            </div>

            <label className="checkbox-inline">
              <input
                type="checkbox"
                checked={autoSend}
                onChange={(e) => handleToggleAutoSend(e.target.checked)}
              />
              <span>{t.geminiBridge.autoSendLabel}</span>
            </label>
          </div>

          <div className="export-actions-bar">
            <button
              type="button"
              className="btn-primary"
              disabled={isDispatching || isLoading}
              onClick={() => void handleDispatchToGeminiExplorer()}
            >
              {isDispatching ? (
                <Loader2 size={15} className="spin" />
              ) : (
                <Rocket size={15} />
              )}
              {isDesktopMode
                ? t.geminiBridge.sendToExplorerBtn
                : interpolate(t.geminiBridge.sendToWebBtn, { ai: aiLabel })}
            </button>

            {isDesktopMode && (
              <button
                type="button"
                className="btn-phase2"
                disabled={isCapturing}
                onClick={() => void handleCaptureResponse()}
              >
                {isCapturing ? (
                  <Loader2 size={15} className="spin" />
                ) : (
                  <BookmarkCheck size={15} />
                )}
                {t.geminiBridge.captureResponseBtn}
              </button>
            )}
          </div>
        </div>
      </section>

      {error && <div className="alert-error">{error}</div>}

      {/* Live Markdown Preview */}
      <section className="card-surface">
        <div className="card-header-row wrap-gap">
          <h3>{t.aiExport.previewTitle}</h3>
          {exportData && (
            <span className="helper-chip">
              {exportData.filename} •{' '}
              {exportData.markdown.length.toLocaleString(localeFormat)}{' '}
              {t.aiExport.charsUnit}
            </span>
          )}
        </div>

        {isLoading && !exportData ? (
          <div className="loading-card">
            <Loader2 size={20} className="spin" />
            <span>{t.aiExport.loading}</span>
          </div>
        ) : exportData ? (
          <pre className="markdown-preview">{exportData.markdown}</pre>
        ) : null}
      </section>
    </div>
  );
}
