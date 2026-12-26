import { useEffect, useMemo, useRef, useState } from 'react';
import { Check, Copy, Download, Feather, X } from 'lucide-react';
import { copy, tr } from '../i18n';
import type { Lang, Note } from '../types';
import { copyToClipboard, formatNumber, padIndex } from '../lib/utils';
import { buildSynthesis, defaultDraftTitle } from '../lib/synthesis';
import { useBodyScrollLock } from '../hooks/useBodyScrollLock';
import { MaturityPill } from './ui';

interface SynthesisDrawerProps {
  notes: Note[];
  lang: Lang;
  onClose: () => void;
}

function safeFilename(title: string): string {
  const ascii = title
    .replace(/[^\p{L}\p{N}]+/gu, '-')
    .replace(/^-+|-+$/g, '')
    .slice(0, 64);
  return `${ascii || 'rapeythvan-draft'}.md`;
}

export function SynthesisDrawer({ notes, lang, onClose }: SynthesisDrawerProps) {
  const [title, setTitle] = useState('');
  const [copied, setCopied] = useState(false);
  const closeRef = useRef<HTMLButtonElement>(null);
  const copyTimer = useRef<number | null>(null);
  useBodyScrollLock(true);

  const fallbackTitle = useMemo(() => defaultDraftTitle(notes, lang), [notes, lang]);
  const draft = useMemo(() => buildSynthesis(notes, lang, title), [notes, lang, title]);

  useEffect(() => {
    closeRef.current?.focus();
  }, []);

  useEffect(() => {
    const onKeyDown = (event: KeyboardEvent) => {
      if (event.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [onClose]);

  useEffect(
    () => () => {
      if (copyTimer.current) window.clearTimeout(copyTimer.current);
    },
    [],
  );

  const handleCopy = async () => {
    const ok = await copyToClipboard(draft.markdown);
    if (!ok) return;
    setCopied(true);
    if (copyTimer.current) window.clearTimeout(copyTimer.current);
    copyTimer.current = window.setTimeout(() => setCopied(false), 2200);
  };

  const handleDownload = () => {
    const blob = new Blob([draft.markdown], { type: 'text/markdown;charset=utf-8' });
    const url = URL.createObjectURL(blob);
    const anchor = document.createElement('a');
    anchor.href = url;
    anchor.download = safeFilename(draft.title);
    document.body.appendChild(anchor);
    anchor.click();
    anchor.remove();
    URL.revokeObjectURL(url);
  };

  return (
    <div
      className="overlay drawer-overlay"
      onMouseDown={(event) => {
        if (event.target === event.currentTarget) onClose();
      }}
    >
      <aside className="synthesis-drawer" role="dialog" aria-modal="true" aria-labelledby="synthesis-title">
        <header className="drawer-head">
          <div className="drawer-head-copy">
            <span className="drawer-kicker mono-label">
              <Feather size={13} strokeWidth={1.8} aria-hidden="true" />
              {tr(copy.synthesis.kicker, lang)}
            </span>
            <h2 id="synthesis-title" className="drawer-title">
              {tr(copy.synthesis.titleLabel, lang)}
            </h2>
          </div>
          <button
            ref={closeRef}
            type="button"
            className="icon-button"
            onClick={onClose}
            aria-label={tr(copy.synthesis.close, lang)}
          >
            <X size={18} strokeWidth={1.8} aria-hidden="true" />
          </button>
        </header>

        <div className="drawer-scroll">
          <p className="drawer-intro">{tr(copy.synthesis.intro, lang)}</p>

          <div className="draft-title-group">
            <label className="mono-label" htmlFor="synthesis-title-input">
              {tr(copy.synthesis.titleLabel, lang)}
            </label>
            <input
              id="synthesis-title-input"
              className="draft-title-input"
              type="text"
              value={title}
              placeholder={fallbackTitle}
              onChange={(event) => setTitle(event.target.value)}
              autoComplete="off"
            />
          </div>

          <div className="synthesis-meta mono-label">
            <span dir="ltr">DRAFT-01</span>
            <span aria-hidden="true">/</span>
            <span>
              {formatNumber(notes.length, lang)} {tr(copy.garden.notesCount, lang)}
            </span>
            <span aria-hidden="true">/</span>
            <span>
              ~{formatNumber(draft.wordCount, lang)} {lang === 'fa' ? 'کلمه' : 'words'}
            </span>
          </div>

          <article className="draft-paper">
            <section className="draft-block">
              <h3 className="draft-block-heading">
                <span className="draft-block-num" dir="ltr">
                  00
                </span>
                {tr(copy.synthesis.abstract, lang)}
              </h3>
              <p className="draft-abstract">{draft.abstract}</p>
            </section>

            <section className="draft-block">
              <h3 className="draft-block-heading">
                <span className="draft-block-num" dir="ltr">
                  OUTLINE
                </span>
                {tr(copy.synthesis.outline, lang)}
              </h3>
              <ol className="outline-list">
                {draft.sections.map((section) => (
                  <li key={section.id} className="outline-item">
                    <h4>{section.heading}</h4>
                    {section.body.split('\n\n').map((paragraph, index) => (
                      <p key={index}>{paragraph}</p>
                    ))}
                  </li>
                ))}
              </ol>
            </section>

            <section className="draft-block">
              <h3 className="draft-block-heading">
                <span className="draft-block-num" dir="ltr">
                  SRC
                </span>
                {tr(copy.synthesis.sources, lang)}
              </h3>
              <ul className="source-list">
                {notes.map((note, index) => (
                  <li key={note.id} className="source-item">
                    <span className="source-index mono-label" dir="ltr">
                      {padIndex(index + 1, 'en')}
                    </span>
                    <div className="source-main">
                      <span className="source-title">{note.title[lang]}</span>
                      <span className="source-meta">
                        {tr(copy.garden.collections[note.collection], lang)}
                      </span>
                    </div>
                    <MaturityPill maturity={note.maturity} lang={lang} withLabel={false} />
                  </li>
                ))}
              </ul>
            </section>
          </article>

          <p className="drawer-local-note">
            <span className="status-dot status-dot-green" aria-hidden="true" />
            {tr(copy.synthesis.localNote, lang)}
          </p>
        </div>

        <footer className="drawer-foot">
          <button type="button" className="btn btn-ghost btn-small" onClick={handleCopy}>
            {copied ? (
              <Check size={15} strokeWidth={2} aria-hidden="true" />
            ) : (
              <Copy size={15} strokeWidth={1.8} aria-hidden="true" />
            )}
            {tr(copied ? copy.synthesis.copied : copy.synthesis.copy, lang)}
          </button>
          <button type="button" className="btn btn-primary btn-small" onClick={handleDownload}>
            <Download size={15} strokeWidth={2} aria-hidden="true" />
            {tr(copy.synthesis.download, lang)}
          </button>
        </footer>
      </aside>
    </div>
  );
}
