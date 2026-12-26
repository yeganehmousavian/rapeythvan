import { useEffect, useMemo, useState } from 'react';
import { ArrowUpRight, Link2 } from 'lucide-react';
import { critiques, notes } from '../data';
import { copy, tr } from '../i18n';
import type { Critique, CritiqueKind, Density, Lang } from '../types';
import { formatNumber, padIndex } from '../lib/utils';
import { CornerMarks, Rating, SectionIntro } from './ui';
import { CritiqueModal, critiqueKindIcons } from './CritiqueModal';

type KindFilter = 'all' | CritiqueKind;

export function CritiqueArchive({ lang, density }: { lang: Lang; density: Density }) {
  const [kindFilter, setKindFilter] = useState<KindFilter>('all');
  const [activeCritiqueId, setActiveCritiqueId] = useState<string | null>(null);

  useEffect(() => {
    const onOpenCritique = (event: Event) => {
      const id = (event as CustomEvent<string>).detail;
      if (critiques.some((critique) => critique.id === id)) setActiveCritiqueId(id);
    };
    window.addEventListener('rv:open-critique', onOpenCritique);
    return () => window.removeEventListener('rv:open-critique', onOpenCritique);
  }, []);

  const visibleCritiques = useMemo(
    () =>
      kindFilter === 'all'
        ? critiques
        : critiques.filter((critique) => critique.kind === kindFilter),
    [kindFilter],
  );

  const activeCritique = activeCritiqueId
    ? critiques.find((critique) => critique.id === activeCritiqueId) ?? null
    : null;

  const openLinkedNote = (noteId: string) => {
    setActiveCritiqueId(null);
    window.setTimeout(() => {
      document.getElementById('garden')?.scrollIntoView({ behavior: 'smooth', block: 'start' });
      window.dispatchEvent(new CustomEvent('rv:open-note', { detail: noteId }));
    }, 60);
  };

  const noteTitle = (id: string) => notes.find((note) => note.id === id)?.title[lang] ?? id;

  const filters: { key: KindFilter; label: string; count: number }[] = [
    { key: 'all', label: tr(copy.critiques.all, lang), count: critiques.length },
    ...(['film', 'software', 'book'] as CritiqueKind[]).map((key) => ({
      key,
      label: tr(copy.critiques.kinds[key], lang),
      count: critiques.filter((critique) => critique.kind === key).length,
    })),
  ];

  const renderKindBadge = (critique: Critique) => {
    const Icon = critiqueKindIcons[critique.kind];
    return (
      <span className="kind-badge">
        <Icon size={13} strokeWidth={1.7} aria-hidden="true" />
        {tr(copy.critiques.kinds[critique.kind], lang)}
      </span>
    );
  };

  return (
    <section id="critiques" className="section section-critiques" aria-labelledby="critiques-title">
      <div className="container">
        <SectionIntro
          id="critiques-title"
          index="04"
          eyebrow={tr(copy.critiques.eyebrow, lang)}
          title={tr(copy.critiques.title, lang)}
          description={tr(copy.critiques.description, lang)}
        >
          <div className="section-aside-badge">
            <Link2 size={16} strokeWidth={1.6} aria-hidden="true" />
            <span className="mono-label" dir="ltr">
              CROSS-LINKED / NOTES
            </span>
            <ArrowUpRight size={16} strokeWidth={1.6} aria-hidden="true" />
          </div>
        </SectionIntro>

        <div className="garden-toolbar">
          <div className="chip-row garden-filters" role="group" aria-label={tr(copy.critiques.filtersAria, lang)}>
            {filters.map((filter) => (
              <button
                key={filter.key}
                type="button"
                className={`filter-chip${kindFilter === filter.key ? ' is-active' : ''}`}
                aria-pressed={kindFilter === filter.key}
                onClick={() => setKindFilter(filter.key)}
              >
                <span>{filter.label}</span>
                <span className="filter-chip-count" dir="ltr">
                  {formatNumber(filter.count, lang)}
                </span>
              </button>
            ))}
          </div>
          <span className="garden-result-count mono-label">
            {formatNumber(visibleCritiques.length, lang)} {tr(copy.palette.types.critique, lang)}
          </span>
        </div>

        {density === 'grid' ? (
          <div className="critique-grid">
            {visibleCritiques.map((critique, index) => (
              <article className="critique-card" key={critique.id}>
                <CornerMarks />
                <header className="critique-head">
                  <span className="mono-label" dir="ltr">
                    CRT-{padIndex(index + 1, 'en')}
                  </span>
                  {renderKindBadge(critique)}
                </header>

                <div className="critique-rating-row">
                  <Rating value={critique.rating} lang={lang} />
                  <span className="mono-label" dir="ltr">
                    {critique.year}
                  </span>
                </div>

                <h3 className="critique-title">
                  <button
                    type="button"
                    className="critique-title-button"
                    onClick={() => setActiveCritiqueId(critique.id)}
                  >
                    {critique.title[lang]}
                  </button>
                </h3>
                <p className="critique-creator">{critique.creator}</p>

                <div className="critique-lenses" aria-label={tr(copy.critiques.lenses, lang)}>
                  {critique.lenses.map((lens) => (
                    <span className="mini-tag" key={lens.en}>
                      {lens[lang]}
                    </span>
                  ))}
                </div>

                <blockquote className="critique-verdict">{critique.verdict[lang]}</blockquote>

                <footer className="critique-foot">
                  <div className="critique-notes">
                    <span className="mono-label">{tr(copy.critiques.linkedNotes, lang)}</span>
                    <div className="critique-note-chips">
                      {critique.noteIds.map((noteId) => (
                        <button
                          type="button"
                          key={noteId}
                          className="critique-note-chip"
                          onClick={() => openLinkedNote(noteId)}
                          title={noteTitle(noteId)}
                        >
                          <Link2 size={11} strokeWidth={1.8} aria-hidden="true" />
                          <span>{noteTitle(noteId)}</span>
                        </button>
                      ))}
                    </div>
                  </div>
                  <button
                    type="button"
                    className="critique-open"
                    onClick={() => setActiveCritiqueId(critique.id)}
                  >
                    {tr(copy.critiques.readMore, lang)}
                    <ArrowUpRight size={15} strokeWidth={1.9} className="related-arrow" aria-hidden="true" />
                  </button>
                </footer>
              </article>
            ))}
          </div>
        ) : (
          <div className="table-scroll">
            <table className="data-table critiques-table">
              <thead>
                <tr>
                  <th scope="col">{tr(copy.critiques.table.work, lang)}</th>
                  <th scope="col">{tr(copy.critiques.table.kind, lang)}</th>
                  <th scope="col">{tr(copy.critiques.table.year, lang)}</th>
                  <th scope="col">{tr(copy.critiques.table.rating, lang)}</th>
                  <th scope="col">{tr(copy.critiques.table.lenses, lang)}</th>
                  <th scope="col">{tr(copy.critiques.table.notes, lang)}</th>
                  <th scope="col">
                    <span className="sr-only">{tr(copy.critiques.readMore, lang)}</span>
                  </th>
                </tr>
              </thead>
              <tbody>
                {visibleCritiques.map((critique) => (
                  <tr key={critique.id}>
                    <th scope="row">
                      <button
                        type="button"
                        className="table-note-button"
                        onClick={() => setActiveCritiqueId(critique.id)}
                      >
                        {critique.title[lang]}
                      </button>
                      <span className="table-sub">{critique.creator}</span>
                    </th>
                    <td>{renderKindBadge(critique)}</td>
                    <td>
                      <span className="mono-label" dir="ltr">
                        {critique.year}
                      </span>
                    </td>
                    <td>
                      <Rating value={critique.rating} lang={lang} compact />
                    </td>
                    <td>
                      <div className="note-tags table-tags">
                        {critique.lenses.map((lens) => (
                          <span className="mini-tag" key={lens.en}>
                            {lens[lang]}
                          </span>
                        ))}
                      </div>
                    </td>
                    <td>
                      <div className="critique-note-chips table-note-chips">
                        {critique.noteIds.map((noteId) => (
                          <button
                            type="button"
                            key={noteId}
                            className="critique-note-chip"
                            onClick={() => openLinkedNote(noteId)}
                            title={noteTitle(noteId)}
                          >
                            <Link2 size={11} strokeWidth={1.8} aria-hidden="true" />
                            <span>{noteTitle(noteId)}</span>
                          </button>
                        ))}
                      </div>
                    </td>
                    <td>
                      <button
                        type="button"
                        className="icon-button"
                        onClick={() => setActiveCritiqueId(critique.id)}
                        aria-label={`${tr(copy.critiques.readMore, lang)}: ${critique.title[lang]}`}
                      >
                        <ArrowUpRight size={17} strokeWidth={1.8} aria-hidden="true" />
                      </button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>

      {activeCritique ? (
        <CritiqueModal
          key={activeCritique.id}
          critique={activeCritique}
          notes={notes}
          lang={lang}
          onOpenNote={openLinkedNote}
          onClose={() => setActiveCritiqueId(null)}
        />
      ) : null}
    </section>
  );
}
