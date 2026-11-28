import { useEffect, useState } from 'react';
import { Loader2, Rocket, Sparkles, X } from 'lucide-react';
import { askGeminiDesktop } from '../../api/client';
import { interpolate } from '../../i18n/translations';
import { useLanguage } from '../../i18n/useLanguage';
import type {
  BirthDataInput,
  FocusMode,
  TargetAiProvider,
} from '../../types/astrology';
import { FOCUS_MODE_CODES } from './astroTooltips';

const AUTO_SEND_STORAGE_KEY = 'astrologer_lite_auto_send';

function readStoredAutoSend(): boolean {
  try {
    const val = window.localStorage.getItem(AUTO_SEND_STORAGE_KEY);
    if (val === 'false') return false;
  } catch {
    // Ignore storage errors
  }
  return true;
}

function defaultFocusForTab(tab: string): FocusMode {
  if (tab === 'transits' || tab === 'progressions') return 'transit_forecast';
  if (tab === 'synastry') return 'synastry';
  if (tab === 'stars_parts') return 'karmic_stars_parts';
  return 'general';
}

const TARGET_AI_OPTIONS: Array<{ id: TargetAiProvider; label: string }> = [
  { id: 'gemini', label: 'Gemini' },
  { id: 'chatgpt', label: 'ChatGPT' },
  { id: 'claude', label: 'Claude' },
];

export interface AskGeminiModalProps {
  isOpen: boolean;
  onClose: () => void;
  activeTab: string;
  birthData: BirthDataInput;
  partnerData: BirthDataInput;
  activeTransitDate: string;
  activeProgressionDate: string;
  onDispatched?: () => Promise<void> | void;
  onNotify?: (message: string, kind?: 'success' | 'error' | 'info') => void;
}

export function AskGeminiModal({
  isOpen,
  onClose,
  activeTab,
  birthData,
  partnerData,
  activeTransitDate,
  activeProgressionDate,
  onDispatched,
  onNotify,
}: AskGeminiModalProps) {
  const { lang, t } = useLanguage();

  const [prevOpen, setPrevOpen] = useState(isOpen);
  const [focusMode, setFocusMode] = useState<FocusMode>(() =>
    defaultFocusForTab(activeTab),
  );
  const [includeTransits, setIncludeTransits] = useState(true);
  const [includeProgressions, setIncludeProgressions] = useState(true);
  const [includeSynastry, setIncludeSynastry] = useState(
    activeTab === 'synastry',
  );
  const [customQuestion, setCustomQuestion] = useState('');
  const [targetAi, setTargetAi] = useState<TargetAiProvider>('gemini');
  const [autoSend, setAutoSend] = useState<boolean>(readStoredAutoSend);
  const [isSending, setIsSending] = useState(false);
  const [error, setError] = useState<string | null>(null);

  // Sync contextual defaults when opening the modal
  if (isOpen !== prevOpen) {
    setPrevOpen(isOpen);
    if (isOpen) {
      setFocusMode(defaultFocusForTab(activeTab));
      setIncludeSynastry(activeTab === 'synastry');
      setError(null);
    }
  }

  useEffect(() => {
    if (!isOpen) return;
    const handleKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        onClose();
      }
    };
    window.addEventListener('keydown', handleKey);
    return () => window.removeEventListener('keydown', handleKey);
  }, [isOpen, onClose]);

  if (!isOpen) {
    return null;
  }

  const handleToggleAutoSend = (checked: boolean) => {
    setAutoSend(checked);
    try {
      window.localStorage.setItem(AUTO_SEND_STORAGE_KEY, String(checked));
    } catch {
      // Ignore storage errors
    }
  };

  const handleApplyPreset = (preset: string) => {
    setCustomQuestion((prev) => {
      const trimmed = prev.trim();
      if (!trimmed) return preset;
      if (trimmed.includes(preset)) return prev;
      return `${trimmed}\n${preset}`;
    });
  };

  const handleSend = async (e: React.FormEvent) => {
    e.preventDefault();
    setIsSending(true);
    setError(null);
    try {
      const res = await askGeminiDesktop({
        natal: { ...birthData, lang },
        focus_mode: focusMode,
        include_transits: includeTransits,
        transit_date: includeTransits ? activeTransitDate : null,
        include_progressions: includeProgressions,
        progression_date: includeProgressions ? activeProgressionDate : null,
        include_synastry: includeSynastry || focusMode === 'synastry',
        partner:
          includeSynastry || focusMode === 'synastry'
            ? { ...partnerData, lang }
            : null,
        custom_question: customQuestion.trim() || null,
        lang,
        auto_send: autoSend,
        target_ai: targetAi,
      });

      try {
        await navigator.clipboard.writeText(res.prompt_text);
      } catch {
        // Ignore clipboard denial in restricted environments
      }

      const aiLabel =
        TARGET_AI_OPTIONS.find((a) => a.id === targetAi)?.label ?? 'Gemini';

      if (res.dispatched_to_embedded_browser) {
        await onDispatched?.();
        onNotify?.(t.geminiBridge.dispatchedToast, 'success');
      } else {
        window.open(res.target_url, '_blank', 'noopener,noreferrer');
        onNotify?.(
          interpolate(t.geminiBridge.openedWebToast, { ai: aiLabel }),
          'success',
        );
      }
      onClose();
    } catch (err) {
      setError(
        err instanceof Error ? err.message : t.aiExport.errorFallback,
      );
    } finally {
      setIsSending(false);
    }
  };

  const selectedAiLabel =
    TARGET_AI_OPTIONS.find((a) => a.id === targetAi)?.label ?? 'Gemini';

  return (
    <div
      className="modal-backdrop"
      role="dialog"
      aria-modal="true"
      onClick={onClose}
    >
      <div
        className="modal-card modal-card-lg"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="modal-header">
          <div className="modal-title-block">
            <h2 className="modal-title">{t.geminiBridge.modalTitle}</h2>
            <p className="card-subtitle">{t.geminiBridge.modalSubtitle}</p>
          </div>
          <button
            type="button"
            className="btn-icon-ghost"
            onClick={onClose}
            aria-label={t.explorer.viewerCloseBtn}
          >
            <X size={18} />
          </button>
        </div>

        <form className="modal-form" onSubmit={handleSend}>
          {/* Focus Mode & Target AI */}
          <div className="form-grid-2">
            <div className="form-field">
              <label htmlFor="ask-focus-mode" className="form-label-sm">
                <Sparkles size={13} /> {t.explorer.viewerFocusPrefix}
              </label>
              <select
                id="ask-focus-mode"
                className="input-control input-sm"
                value={focusMode}
                onChange={(e) => {
                  const next = e.target.value as FocusMode;
                  setFocusMode(next);
                  if (next === 'synastry') setIncludeSynastry(true);
                }}
              >
                {FOCUS_MODE_CODES.map((code) => (
                  <option key={code} value={code}>
                    {t.focusModes[code].label}
                  </option>
                ))}
              </select>
            </div>

            <div className="form-field">
              <span className="form-label-sm">
                {t.geminiBridge.targetAiLabel}
              </span>
              <div className="segmented-mini">
                {TARGET_AI_OPTIONS.map((ai) => (
                  <button
                    key={ai.id}
                    type="button"
                    className={targetAi === ai.id ? 'active' : ''}
                    onClick={() => setTargetAi(ai.id)}
                  >
                    {ai.label}
                  </button>
                ))}
              </div>
            </div>
          </div>

          {/* Context Checkboxes */}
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
                checked={includeSynastry || focusMode === 'synastry'}
                onChange={(e) => setIncludeSynastry(e.target.checked)}
              />
              <span>
                {t.aiExport.includeSynastry} ({partnerData.name})
              </span>
            </label>
          </div>

          {/* Clickable Preset Questions */}
          <div className="form-field">
            <span className="form-label-sm">
              {t.geminiBridge.presetQuestionsLabel}
            </span>
            <div className="preset-chips-list">
              {t.geminiBridge.presets.map((preset, idx) => (
                <button
                  key={idx}
                  type="button"
                  className="preset-chip-btn"
                  onClick={() => handleApplyPreset(preset)}
                >
                  + {preset}
                </button>
              ))}
            </div>
          </div>

          {/* Custom Question Box */}
          <div className="form-field">
            <label htmlFor="ask-custom-question" className="form-label-sm">
              {t.geminiBridge.customQuestionLabel}
            </label>
            <textarea
              id="ask-custom-question"
              rows={3}
              className="input-control textarea-control"
              value={customQuestion}
              onChange={(e) => setCustomQuestion(e.target.value)}
              placeholder={t.geminiBridge.customQuestionPlaceholder}
            />
          </div>

          {error && <div className="alert-error">{error}</div>}

          <div className="modal-footer">
            <label className="checkbox-inline">
              <input
                type="checkbox"
                checked={autoSend}
                onChange={(e) => handleToggleAutoSend(e.target.checked)}
              />
              <span>{t.geminiBridge.autoSendLabel}</span>
            </label>

            <div className="modal-footer-right">
              <button
                type="button"
                className="btn-secondary btn-sm"
                onClick={onClose}
              >
                {t.explorer.cancelBtn}
              </button>
              <button
                type="submit"
                className="btn-primary"
                disabled={isSending}
              >
                {isSending ? (
                  <>
                    <Loader2 size={15} className="spin" />{' '}
                    {t.geminiBridge.sendingBtn}
                  </>
                ) : (
                  <>
                    <Rocket size={15} />{' '}
                    {interpolate(t.geminiBridge.sendBtn, {
                      ai: selectedAiLabel,
                    })}
                  </>
                )}
              </button>
            </div>
          </div>
        </form>
      </div>
    </div>
  );
}
