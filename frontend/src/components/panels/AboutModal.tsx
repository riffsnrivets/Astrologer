import { useEffect } from 'react';
import {
  Compass,
  Cpu,
  Globe,
  HeartHandshake,
  Sparkles,
  X,
} from 'lucide-react';
import { useLanguage } from '../../i18n/useLanguage';

export interface AboutModalProps {
  isOpen: boolean;
  onClose: () => void;
}

export function AboutModal({ isOpen, onClose }: AboutModalProps) {
  const { t } = useLanguage();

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

  return (
    <div
      className="modal-backdrop"
      role="dialog"
      aria-modal="true"
      aria-labelledby="about-modal-title"
      onClick={onClose}
    >
      <div
        className="modal-card modal-card-lg about-modal-card"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="modal-header">
          <div className="modal-title-block">
            <h2 id="about-modal-title" className="modal-title">
              {t.about.modalTitle}
            </h2>
          </div>
          <button
            type="button"
            className="btn-icon-ghost"
            onClick={onClose}
            aria-label={t.about.closeBtn}
          >
            <X size={18} />
          </button>
        </div>

        <div className="modal-body-scroll about-modal-body">
          {/* Hero Brand Block */}
          <section className="about-hero">
            <div className="about-logo-showcase">
              <img
                src="/riffs-and-rivets-logo.png"
                alt="Riffs & Rivets Logo"
                className="about-logo-img"
              />
            </div>

            <div className="about-hero-text">
              <div className="about-title-row">
                <span className="about-app-name">{t.app.title}</span>
                <span className="about-version-pill">
                  {t.about.versionBadge}
                </span>
                <span className="studio-badge">Riffs &amp; Rivets</span>
              </div>

              <p className="about-studio-headline">{t.about.studioHeadline}</p>

              <blockquote className="about-motto-banner">
                <Sparkles size={15} className="about-motto-icon shrink-0" />
                <div>
                  <div className="about-motto-quote">
                    &ldquo;{t.about.mottoQuote}&rdquo;
                  </div>
                  <div className="about-motto-sub">
                    {t.about.mottoLocalizedSub}
                  </div>
                </div>
              </blockquote>
            </div>
          </section>

          {/* Story & Philosophy Card */}
          <section className="about-story-card">
            <h3>{t.about.storyTitle}</h3>
            <p>{t.about.storyBody}</p>
          </section>

          {/* 4-Card Technical & Human Capabilities Grid */}
          <section className="about-cards-grid">
            <article className="about-feature-card">
              <div className="about-feature-icon">
                <Cpu size={17} />
              </div>
              <h4>{t.about.cards.engine.title}</h4>
              <p>{t.about.cards.engine.desc}</p>
            </article>

            <article className="about-feature-card">
              <div className="about-feature-icon">
                <Compass size={17} />
              </div>
              <h4>{t.about.cards.modules.title}</h4>
              <p>{t.about.cards.modules.desc}</p>
            </article>

            <article className="about-feature-card">
              <div className="about-feature-icon">
                <HeartHandshake size={17} />
              </div>
              <h4>{t.about.cards.humanFirst.title}</h4>
              <p>{t.about.cards.humanFirst.desc}</p>
            </article>

            <article className="about-feature-card">
              <div className="about-feature-icon">
                <Globe size={17} />
              </div>
              <h4>{t.about.cards.multilingual.title}</h4>
              <p>{t.about.cards.multilingual.desc}</p>
            </article>
          </section>
        </div>

        <div className="modal-footer">
          <span className="about-footer-copy">{t.about.footerText}</span>
          <button
            type="button"
            className="btn-primary btn-sm"
            onClick={onClose}
          >
            {t.about.closeBtn}
          </button>
        </div>
      </div>
    </div>
  );
}
