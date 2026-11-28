import { useEffect, useState } from 'react';
import {
  Bot,
  Calendar,
  Check,
  Copy,
  Download,
  Loader2,
  Trash2,
  User,
  X,
} from 'lucide-react';
import { useLanguage } from '../../i18n/useLanguage';
import type { SavedReadingDetail } from '../../types/astrology';
import { triggerTextDownload } from './astroTooltips';

export interface ReadingViewerModalProps {
  reading: SavedReadingDetail | null;
  isLoading: boolean;
  onClose: () => void;
  onDelete: (id: string) => Promise<void>;
  onNotify?: (message: string, kind?: 'success' | 'error' | 'info') => void;
}

export function ReadingViewerModal({
  reading,
  isLoading,
  onClose,
  onDelete,
  onNotify,
}: ReadingViewerModalProps) {
  const { lang, t } = useLanguage();
  const [copied, setCopied] = useState(false);
  const [isDeleting, setIsDeleting] = useState(false);

  useEffect(() => {
    if (!reading && !isLoading) return;
    const handleKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        onClose();
      }
    };
    window.addEventListener('keydown', handleKey);
    return () => window.removeEventListener('keydown', handleKey);
  }, [reading, isLoading, onClose]);

  if (!reading && !isLoading) {
    return null;
  }

  const handleCopy = async () => {
    if (!reading) return;
    try {
      await navigator.clipboard.writeText(reading.content_markdown);
      setCopied(true);
      window.setTimeout(() => setCopied(false), 2000);
    } catch {
      onNotify?.(t.aiExport.clipboardBlocked, 'error');
    }
  };

  const handleDownload = () => {
    if (!reading) return;
    triggerTextDownload(
      reading.filename || `${reading.profile_slug || 'reading'}.md`,
      reading.content_markdown,
      'text/markdown;charset=utf-8',
    );
  };

  const handleDelete = async () => {
    if (!reading) return;
    setIsDeleting(true);
    try {
      await onDelete(reading.id);
      onClose();
    } finally {
      setIsDeleting(false);
    }
  };

  const formattedDate = reading?.created_at
    ? new Date(reading.created_at).toLocaleString(
        lang === 'tr' ? 'tr-TR' : lang === 'fr' ? 'fr-FR' : 'en-US',
        { dateStyle: 'medium', timeStyle: 'short' },
      )
    : '';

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
        {isLoading && !reading ? (
          <div className="loading-card">
            <Loader2 size={20} className="spin" />
            <span>{t.app.preparingData}</span>
          </div>
        ) : reading ? (
          <>
            <div className="modal-header">
              <div className="modal-title-block">
                <h2 className="modal-title">{reading.title}</h2>
                <div className="modal-meta-row">
                  <span className="meta-chip">
                    <User size={12} /> {reading.profile_name}
                  </span>
                  <span className="meta-chip">
                    <Bot size={12} /> {reading.source_ai}
                  </span>
                  {reading.focus_mode && (
                    <span className="meta-chip">
                      {t.explorer.viewerFocusPrefix}: {reading.focus_mode}
                    </span>
                  )}
                  {formattedDate && (
                    <span className="meta-chip">
                      <Calendar size={12} /> {formattedDate}
                    </span>
                  )}
                </div>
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

            <div className="modal-body-scroll">
              {reading.prompt_used && (
                <details className="reading-prompt-details">
                  <summary>{t.explorer.viewerPromptUsed}</summary>
                  <pre className="reading-prompt-pre">{reading.prompt_used}</pre>
                </details>
              )}

              <div className="reading-markdown-box">
                <pre className="markdown-preview reading-content-pre">
                  {reading.content_markdown}
                </pre>
              </div>
            </div>

            <div className="modal-footer">
              <div className="modal-footer-left">
                <button
                  type="button"
                  className="btn-secondary btn-sm"
                  onClick={() => void handleCopy()}
                >
                  {copied ? <Check size={14} /> : <Copy size={14} />}
                  {copied
                    ? t.explorer.viewerCopiedBtn
                    : t.explorer.viewerCopyBtn}
                </button>
                <button
                  type="button"
                  className="btn-secondary btn-sm"
                  onClick={handleDownload}
                >
                  <Download size={14} /> {t.explorer.viewerDownloadBtn}
                </button>
              </div>

              <div className="modal-footer-right">
                <button
                  type="button"
                  className="btn-danger-soft btn-sm"
                  onClick={() => void handleDelete()}
                  disabled={isDeleting}
                >
                  {isDeleting ? (
                    <Loader2 size={14} className="spin" />
                  ) : (
                    <Trash2 size={14} />
                  )}
                  {t.explorer.viewerDeleteBtn}
                </button>
                <button
                  type="button"
                  className="btn-primary btn-sm"
                  onClick={onClose}
                >
                  {t.explorer.viewerCloseBtn}
                </button>
              </div>
            </div>
          </>
        ) : null}
      </div>
    </div>
  );
}
