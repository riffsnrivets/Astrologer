import { useEffect, useRef, useState } from 'react';
import { Info, Sparkles } from 'lucide-react';
import { useLanguage } from '../../i18n/useLanguage';

export interface AboutPopoverProps {
  onOpenFullAbout?: () => void;
}

export function AboutPopover({ onOpenFullAbout }: AboutPopoverProps) {
  const { t } = useLanguage();
  const [isOpen, setIsOpen] = useState(false);

  const containerRef = useRef<HTMLDivElement>(null);
  const closeTimerRef = useRef<number | null>(null);

  const clearCloseTimer = () => {
    if (closeTimerRef.current !== null) {
      window.clearTimeout(closeTimerRef.current);
      closeTimerRef.current = null;
    }
  };

  const handleMouseEnter = () => {
    clearCloseTimer();
    setIsOpen(true);
  };

  const handleMouseLeave = () => {
    clearCloseTimer();
    closeTimerRef.current = window.setTimeout(() => {
      setIsOpen(false);
    }, 140);
  };

  useEffect(() => {
    return () => clearCloseTimer();
  }, []);

  useEffect(() => {
    if (!isOpen) return;
    const handleOutside = (event: MouseEvent) => {
      if (
        containerRef.current &&
        !containerRef.current.contains(event.target as Node)
      ) {
        setIsOpen(false);
      }
    };
    const handleKey = (event: KeyboardEvent) => {
      if (event.key === 'Escape') {
        setIsOpen(false);
      }
    };
    document.addEventListener('mousedown', handleOutside);
    window.addEventListener('keydown', handleKey);
    return () => {
      document.removeEventListener('mousedown', handleOutside);
      window.removeEventListener('keydown', handleKey);
    };
  }, [isOpen]);

  return (
    <div
      ref={containerRef}
      className="brand-lockup brand-popover-anchor"
      onMouseLeave={handleMouseLeave}
    >
      <div>
        <div className="brand-title-row">
          <h1 className="brand-title">{t.app.title}</h1>
          <button
            type="button"
            className={`brand-info-trigger ${isOpen ? 'active' : ''}`}
            aria-label={t.about.aboutBtn}
            aria-expanded={isOpen}
            onMouseEnter={handleMouseEnter}
            onFocus={handleMouseEnter}
            onClick={() => {
              clearCloseTimer();
              setIsOpen((prev) => !prev);
            }}
          >
            <Info size={15} />
          </button>
        </div>
        <p className="brand-sub">{t.app.subtitle}</p>
      </div>

      {isOpen && (
        <div
          className="about-hover-popover"
          role="dialog"
          aria-label={t.about.modalTitle}
          onMouseEnter={handleMouseEnter}
        >
          <div className="about-popover-hero">
            <div className="about-popover-medallion">
              <img
                src="/riffs-and-rivets-logo.png"
                alt="Riffs & Rivets Logo"
                className="about-popover-logo"
              />
            </div>

            <div className="about-popover-title-row">
              <strong className="about-popover-app">{t.app.title}</strong>
              <span className="about-version-pill">{t.about.versionBadge}</span>
            </div>
            <span className="about-popover-studio">
              Riffs &amp; Rivets Studio
            </span>
          </div>

          <div className="about-popover-motto">
            <Sparkles size={13} className="about-motto-icon shrink-0" />
            <span>&ldquo;{t.about.mottoQuote}&rdquo;</span>
          </div>

          <p className="about-popover-desc">{t.about.popoverDesc}</p>

          <div className="about-popover-footer">
            <span className="about-popover-tags">
              Swiss Ephemeris • TR/EN/FR • Gemini AI
            </span>
            {onOpenFullAbout && (
              <button
                type="button"
                className="link-btn"
                onClick={() => {
                  setIsOpen(false);
                  onOpenFullAbout();
                }}
              >
                {t.about.moreDetailsBtn}
              </button>
            )}
          </div>
        </div>
      )}
    </div>
  );
}
