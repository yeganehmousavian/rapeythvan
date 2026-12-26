import { useEffect, useMemo, useRef } from 'react';
import { ArrowUpRight, Check, Clock3, Link2, Plus, X } from 'lucide-react';
import { copy, tr } from '../i18n';
import type { Lang, Note } from '../types';
import { formatDate, formatNumber, padIndex } from '../lib/utils';
import { useBodyScrollLock } from '../hooks/useBodyScrollLock';
import { MaturityPill } from './ui';

interface NoteModalProps {
  note: Note;
  notes: Note[];
  lang: Lang;
  selected: boolean;
  onToggleSelect: (id: string) => void;
  onOpenNote: (id: string) => void;
  onClose: () => void;
}

export function NoteModal({
  note,
  notes,
  lang,
  selected,
  onToggleSelect,
  onOpenNote,
  onClose,
}: NoteModalProps) {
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

  const related = useMemo(
    () =>
      notes.filter(
        (other) =>
          other.id !== note.id &&
          (note.links.includes(other.id) || other.links.includes(note.id)),
      ),
    [note, notes],
  );

  const paragraphs = note.body[lang].split(/\n\n/).filter(Boolean);
  const globalIndex = notes.findIndex((item) => item.id === note.id) + 1;

  return (
    <div
      className="overlay modal-overlay"
      onMouseDown={(event) => {
        if (event.target === event.currentTarget) onClose();
      }}
    >
      <article className="note-modal" role="dialog" aria-modal="true" aria-labelledby="note-modal-title">
        <header className="note-modal-head">
          <div className="note-modal-meta">
            <span className="collection-badge">{tr(copy.garden.collections[note.collection], lang)}</span>
            <span className="mono-label" dir="ltr">
              NOTE / {padIndex(globalIndex, 'en')}
            </span>
            <MaturityPill maturity={note.maturity} lang={lang} />
          </div>
          <button
            ref={closeRef}
            type="button"
            className="icon-button"
            onClick={onClose}
            aria-label={tr(copy.garden.modal.close, lang)}
          >
            <X size={18} strokeWidth={1.8} aria-hidden="true" />
          </button>
        </header>

        <div className="note-modal-scroll">
          <h2 id="note-modal-title" className="note-modal-title">
            {note.title[lang]}
          </h2>

          <div className="note-modal-submeta">
            <span>
              <Clock3 size={13} strokeWidth={1.7} aria-hidden="true" />
              {formatNumber(note.readMinutes, lang)} {tr(copy.garden.readTime, lang)}
            </span>
            <span aria-hidden="true">/</span>
            <span>
              {tr(copy.garden.updated, lang)}: {formatDate(note.updatedAt, lang)}
            </span>
            <span aria-hidden="true">/</span>
            <span>
              {formatNumber(related.length, lang)} {tr(copy.garden.linksCount, lang)}
            </span>
          </div>

          <blockquote className="note-claim">
            <span className="mono-label">{tr(copy.garden.modal.claimLabel, lang)}</span>
            <p>{note.claim[lang]}</p>
          </blockquote>

          <div className="note-body">
            {paragraphs.map((paragraph, index) => (
              <p key={index}>{paragraph}</p>
            ))}
          </div>

          <div className="note-modal-tags" aria-label={tr(copy.garden.modal.tags, lang)}>
            {note.tags.map((tag) => (
              <span className="tag" key={tag.en}>
                #{tag[lang]}
              </span>
            ))}
          </div>

          {related.length > 0 ? (
            <section className="related-notes" aria-label={tr(copy.garden.modal.backlinks, lang)}>
              <h3 className="mono-label related-heading">
                <Link2 size={13} strokeWidth={1.8} aria-hidden="true" />
                {tr(copy.garden.modal.backlinks, lang)}
              </h3>
              <div className="related-list">
                {related.map((other) => (
                  <button
                    type="button"
                    className="related-link"
                    key={other.id}
                    onClick={() => onOpenNote(other.id)}
                  >
                    <span className="related-link-main">
                      <span className="related-link-title">{other.title[lang]}</span>
                      <span className="related-link-meta">
                        {tr(copy.garden.collections[other.collection], lang)} /{' '}
                        {tr(copy.garden.maturity[other.maturity], lang)}
                      </span>
                    </span>
                    <ArrowUpRight size={15} strokeWidth={1.8} className="related-arrow" aria-hidden="true" />
                  </button>
                ))}
              </div>
            </section>
          ) : null}
        </div>

        <footer className="note-modal-foot">
          <span className="mono-label note-modal-foot-code" dir="ltr">
            RAPEYTHVAN / GARDEN
          </span>
          <button
            type="button"
            className={`btn btn-small ${selected ? 'btn-selected' : 'btn-primary'}`}
            onClick={() => onToggleSelect(note.id)}
            aria-pressed={selected}
          >
            {selected ? (
              <Check size={15} strokeWidth={2} aria-hidden="true" />
            ) : (
              <Plus size={15} strokeWidth={2} aria-hidden="true" />
            )}
            {tr(selected ? copy.garden.modal.added : copy.garden.modal.add, lang)}
          </button>
        </footer>
      </article>
    </div>
  );
}
