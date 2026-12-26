import { useEffect, useMemo, useRef } from 'react';
import { ArrowUpRight, CheckCircle2, Monitor, BookOpen, Film, X } from 'lucide-react';
import { copy, tr } from '../i18n';
import type { Critique, CritiqueKind, Lang, Note } from '../types';
import { formatNumber, padIndex } from '../lib/utils';
import { useBodyScrollLock } from '../hooks/useBodyScrollLock';
import { Rating } from './ui';

export const critiqueKindIcons: Record<CritiqueKind, typeof Film> = {
  film: Film,
  software: Monitor,
  book: BookOpen,
};

interface CritiqueModalProps {
  critique: Critique;
  notes: Note[];
  lang: Lang;
  onOpenNote: (id: string) => void;
  onClose: () => void;
}

export function CritiqueModal({ critique, notes, lang, onOpenNote, onClose }: CritiqueModalProps) {
  const closeRef = useRef<HTMLButtonElement>(null);
  useBodyScrollLock(true);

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

  const KindIcon = critiqueKindIcons[critique.kind];
  const linkedNotes = useMemo(
    () =>
      critique.noteIds
        .map((id) => notes.find((note) => note.id === id))
        .filter((note): note is Note => Boolean(note)),
    [critique, notes],
  );

  return (
    <div
      className="overlay modal-overlay"
      onMouseDown={(event) => {
        if (event.target === event.currentTarget) onClose();
      }}
    >
      <article
        className="note-modal critique-modal"
        role="dialog"
        aria-modal="true"
        aria-labelledby="critique-modal-title"
      >
        <header className="note-modal-head">
          <div className="note-modal-meta">
            <span className="kind-badge">
              <KindIcon size={13} strokeWidth={1.7} aria-hidden="true" />
              {tr(copy.critiques.kinds[critique.kind], lang)}
            </span>
            <span className="mono-label" dir="ltr">
              CRITIQUE / {critique.year}
            </span>
          </div>
          <button
            ref={closeRef}
            type="button"
            className="icon-button"
            onClick={onClose}
            aria-label={tr(copy.critiques.close, lang)}
          >
            <X size={18} strokeWidth={1.8} aria-hidden="true" />
          </button>
        </header>

        <div className="note-modal-scroll">
          <h2 id="critique-modal-title" className="note-modal-title">
            {critique.title[lang]}
          </h2>
          <div className="critique-modal-sub">
            <span className="critique-creator">{critique.creator}</span>
            <span aria-hidden="true">/</span>
            <span className="mono-label" dir="ltr">
              {critique.year}
            </span>
            <Rating value={critique.rating} lang={lang} />
          </div>

          <div className="critique-lenses" aria-label={tr(copy.critiques.lenses, lang)}>
            {critique.lenses.map((lens) => (
              <span className="tag" key={lens.en}>
                {lens[lang]}
              </span>
            ))}
          </div>

          <blockquote className="note-claim">
            <span className="mono-label">{tr(copy.critiques.verdict, lang)}</span>
            <p>{critique.verdict[lang]}</p>
          </blockquote>

          <div className="note-body">
            {critique.analysis[lang]
              .split(/\n\n/)
              .filter(Boolean)
              .map((paragraph, index) => (
                <p key={index}>{paragraph}</p>
              ))}
          </div>

          <section className="takeaways" aria-label={tr(copy.critiques.takeaways, lang)}>
            <h3 className="mono-label">{tr(copy.critiques.takeaways, lang)}</h3>
            <ul>
              {critique.takeaways.map((takeaway) => (
                <li key={takeaway.en}>
                  <CheckCircle2 size={16} strokeWidth={1.7} aria-hidden="true" />
                  <span>{takeaway[lang]}</span>
                </li>
              ))}
            </ul>
          </section>

          {linkedNotes.length > 0 ? (
            <section className="related-notes" aria-label={tr(copy.critiques.linkedNotes, lang)}>
              <h3 className="mono-label related-heading">{tr(copy.critiques.linkedNotes, lang)}</h3>
              <div className="related-list">
                {linkedNotes.map((note, index) => (
                  <button
                    type="button"
                    className="related-link"
                    key={note.id}
                    onClick={() => onOpenNote(note.id)}
                  >
                    <span className="source-index mono-label" dir="ltr">
                      {padIndex(index + 1, 'en')}
                    </span>
                    <span className="related-link-main">
                      <span className="related-link-title">{note.title[lang]}</span>
                      <span className="related-link-meta">
                        {tr(copy.garden.collections[note.collection], lang)} /{' '}
                        {tr(copy.garden.maturity[note.maturity], lang)} /{' '}
                        {formatNumber(note.readMinutes, lang)} {tr(copy.garden.readTime, lang)}
                      </span>
                    </span>
                    <ArrowUpRight size={15} strokeWidth={1.8} className="related-arrow" aria-hidden="true" />
                  </button>
                ))}
              </div>
            </section>
          ) : null}
        </div>
      </article>
    </div>
  );
}
