import { ArrowUp } from 'lucide-react';
import { copy, tr } from '../i18n';
import { profile } from '../data';
import type { Lang } from '../types';

export function Footer({ lang }: { lang: Lang }) {
  const year = new Date().getFullYear();
  return (
    <footer className="site-footer">
      <div className="container footer-grid">
        <div className="footer-brand">
          <span className="footer-mark" dir="ltr">
            RAPE<span>Y</span>THVAN
          </span>
          <p>{tr(copy.footer.tagline, lang)}</p>
        </div>
        <div className="footer-meta">
          <span className="mono-label">{tr(copy.footer.archive, lang)}</span>
          <span>{profile.name[lang]} — {tr(copy.footer.archive, lang)}</span>
          <span className="footer-draft">{tr(copy.footer.draftNote, lang)}</span>
        </div>
        <div className="footer-side">
          <span className="mono-label" dir="ltr">
            © {year} / {profile.brand.toUpperCase()}
          </span>
          <span>{tr(copy.footer.right, lang)}</span>
          <a href="#identity" className="footer-top">
            {tr(copy.footer.top, lang)}
            <ArrowUp size={15} strokeWidth={1.8} aria-hidden="true" />
          </a>
        </div>
      </div>
    </footer>
  );
}
