import { useCallback, useEffect, useMemo, useState } from 'react';
import { Check, Clock3, Feather, Link2, Plus, X } from 'lucide-react';
import { noteCollections, notes } from '../data';
import { copy, tr } from '../i18n';
import type { Density, Lang, Maturity, Note, NoteCollection } from '../types';
import { formatDate, formatNumber, padIndex } from '../lib/utils';
import { MaturityPill, SectionIntro } from './ui';
import { NoteModal } from './NoteModal';
import { SynthesisDrawer } from './SynthesisDrawer';

type CollectionFilter = 'all' | NoteCollection;
const maturityStates: Maturity[] = ['seed', 'seedling', 'evergreen'];
const demoNoteIds = ['lit-novel-archive', 'phi-attention', 'prog-compression'];

export function KnowledgeGarden({ lang, density }: { lang: Lang; density: Density }) {
  const [collectionFilter, setCollectionFilter] = useState<CollectionFilter>('all');
  const [selectedIds, setSelectedIds] = useState<string[]>([]);
  const [activeNoteId, setActiveNoteId] = useState<string | null>(null);
  const [drawerOpen, setDrawerOpen] = useState(false);

  useEffect(() => {
    const onOpenNote = (event: Event) => {
      const id = (event as CustomEvent<string>).detail;
      if (notes.some((note) => note.id === id)) {
        setDrawerOpen(false);
        setActiveNoteId(id);
      }
    };

    const onDemo = () => {
      const available = demoNoteIds.filter((id) => notes.some((note) => note.id === id));
      setCollectionFilter('all');
      setSelectedIds((previous) => Array.from(new Set([...previous, ...available])));
      setActiveNoteId(null);
      window.requestAnimationFrame(() => {
        document.getElementById('garden')?.scrollIntoView({ behavior: 'smooth', block: 'start' });
        setDrawerOpen(true);
      });
    };

    window.addEventListener('rv:open-note', onOpenNote);
    window.addEventListener('rv:demo-synthesis', onDemo);
    return () => {
      window.removeEventListener('rv:open-note', onOpenNote);
      window.removeEventListener('rv:demo-synthesis', onDemo);
    };
  }, []);

  const visibleNotes = useMemo(
    () =>
      collectionFilter === 'all'
        ? notes
        : notes.filter((note) => note.collection === collectionFilter),
    [collectionFilter],
  );

  const selectedNotes = useMemo(
    () =>
      selectedIds
        .map((id) => notes.find((note) => note.id === id))
        .filter((note): note is Note => Boolean(note)),
    [selectedIds],
  );

  const activeNote = activeNoteId ? notes.find((note) => note.id === activeNoteId) ?? null : null;

  const toggleSelect = useCallback((id: string) => {
    setSelectedIds((previous) =>
      previous.includes(id) ? previous.filter((item) => item !== id) : [...previous, id],
    );
  }, []);

  const clearSelection = useCallback(() => {
    setSelectedIds([]);
    setDrawerOpen(false);
  }, []);

  const filters: { key: CollectionFilter; label: string; count: number }[] = [
    { key: 'all', label: tr(copy.garden.all, lang), count: notes.length },
    ...noteCollections.map((key) => ({
      key,
      label: tr(copy.garden.collections[key], lang),
      count: notes.filter((note) => note.collection === key).length,
    })),
  ];

  const noteNumber = (note: Note) => notes.findIndex((item) => item.id === note.id) + 1;

  return (
    <section id="garden" className="section section-garden" aria-labelledby="garden-title">
      <div className="container">
        <SectionIntro
          id="garden-title"
          index="03"
          eyebrow={tr(copy.garden.eyebrow, lang)}
          title={tr(copy.garden.title, lang)}
          description={tr(copy.garden.description, lang)}
        >
          <div className="maturity-legend" role="group" aria-label={tr(copy.garden.maturityAria, lang)}>
            {maturityStates.map((state) => (
              <MaturityPill key={state} maturity={state} lang={lang} />
            ))}
          </div>
        </SectionIntro>

        <div className="garden-toolbar">
          <div className="chip-row garden-filters" role="group" aria-label={tr(copy.garden.filtersAria, lang)}>
            {filters.map((filter) => (
              <button
                key={filter.key}
                type="button"
                className={`filter-chip${collectionFilter === filter.key ? ' is-active' : ''}`}
                aria-pressed={collectionFilter === filter.key}
                onClick={() => setCollectionFilter(filter.key)}
              >
                <span>{filter.label}</span>
                <span className="filter-chip-count" dir="ltr">
                  {formatNumber(filter.count, lang)}
                </span>
              </button>
            ))}
          </div>
          <span className="garden-result-count mono-label">
            {formatNumber(visibleNotes.length, lang)} {tr(copy.garden.notesCount, lang)}
          </span>
        </div>

        {visibleNotes.length === 0 ? (
          <div className="garden-empty">
            <p>{tr(copy.garden.empty, lang)}</p>
          </div>
        ) : density === 'grid' ? (
          <div className="garden-grid">
            {visibleNotes.map((note) => {
              const selected = selectedIds.includes(note.id);
              return (
                <article className={`note-card${selected ? ' is-selected' : ''}`} key={note.id}>
                  <div className="note-card-top">
                    <div className="note-card-meta">
                      <span className="collection-badge">
                        {tr(copy.garden.collections[note.collection], lang)}
                      </span>
                      <span className="mono-label note-card-id" dir="ltr">
                        N/{padIndex(noteNumber(note), 'en')}
                      </span>
                    </div>
                    <button
                      type="button"
                      className={`select-toggle${selected ? ' is-active' : ''}`}
                      aria-pressed={selected}
                      aria-label={`${tr(selected ? copy.garden.selectedNote : copy.garden.selectNote, lang)}: ${note.title[lang]}`}
                      title={tr(selected ? copy.garden.selectedNote : copy.garden.selectNote, lang)}
                      onClick={() => toggleSelect(note.id)}
                    >
                      {selected ? (
                        <Check size={15} strokeWidth={2.2} aria-hidden="true" />
                      ) : (
                        <Plus size={15} strokeWidth={1.8} aria-hidden="true" />
                      )}
                    </button>
                  </div>

                  <h3 className="note-title">
                    <button
                      type="button"
                      className="note-title-button"
                      onClick={() => setActiveNoteId(note.id)}
                    >
                      {note.title[lang]}
                    </button>
                  </h3>
                  <p className="note-excerpt">{note.excerpt[lang]}</p>

                  <div className="note-tags">
                    {note.tags.map((tag) => (
                      <span className="mini-tag" key={tag.en}>
                        #{tag[lang]}
                      </span>
                    ))}
                  </div>

                  <footer className="note-foot">
                    <MaturityPill maturity={note.maturity} lang={lang} />
                    <div className="note-foot-meta">
                      <span>
                        <Clock3 size={12} strokeWidth={1.7} aria-hidden="true" />
                        {formatNumber(note.readMinutes, lang)} {tr(copy.garden.readTime, lang)}
                      </span>
                      <span aria-hidden="true">/</span>
                      <span>
                        <Link2 size={12} strokeWidth={1.7} aria-hidden="true" />
                        {formatNumber(note.links.length, lang)} {tr(copy.garden.linksCount, lang)}
                      </span>
                    </div>
                  </footer>
                </article>
              );
            })}
          </div>
        ) : (
          <div className="table-scroll">
            <table className="data-table notes-table">
              <thead>
                <tr>
                  <th scope="col">{tr(copy.garden.table.select, lang)}</th>
                  <th scope="col">{tr(copy.garden.table.note, lang)}</th>
                  <th scope="col">{tr(copy.garden.table.collection, lang)}</th>
                  <th scope="col">{tr(copy.garden.table.maturity, lang)}</th>
                  <th scope="col">{tr(copy.garden.table.tags, lang)}</th>
                  <th scope="col">{tr(copy.garden.table.updated, lang)}</th>
                </tr>
              </thead>
              <tbody>
                {visibleNotes.map((note) => {
                  const selected = selectedIds.includes(note.id);
                  return (
                    <tr key={note.id} className={selected ? 'is-selected' : undefined}>
                      <td>
                        <button
                          type="button"
                          className={`select-toggle${selected ? ' is-active' : ''}`}
                          aria-pressed={selected}
                          aria-label={`${tr(selected ? copy.garden.selectedNote : copy.garden.selectNote, lang)}: ${note.title[lang]}`}
                          onClick={() => toggleSelect(note.id)}
                        >
                          {selected ? (
                            <Check size={15} strokeWidth={2.2} aria-hidden="true" />
                          ) : (
                            <Plus size={15} strokeWidth={1.8} aria-hidden="true" />
                          )}
                        </button>
                      </td>
                      <th scope="row">
                        <button
                          type="button"
                          className="table-note-button"
                          onClick={() => setActiveNoteId(note.id)}
                        >
                          {note.title[lang]}
                        </button>
                        <span className="table-sub">{note.excerpt[lang]}</span>
                      </th>
                      <td>
                        <span className="collection-badge">
                          {tr(copy.garden.collections[note.collection], lang)}
                        </span>
                      </td>
                      <td>
                        <MaturityPill maturity={note.maturity} lang={lang} />
                      </td>
                      <td>
                        <div className="note-tags table-tags">
                          {note.tags.map((tag) => (
                            <span className="mini-tag" key={tag.en}>
                              #{tag[lang]}
                            </span>
                          ))}
                        </div>
                      </td>
                      <td className="nowrap">{formatDate(note.updatedAt, lang)}</td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        )}
      </div>

      {selectedIds.length > 0 ? (
        <div className="synthesis-bar" role="region" aria-label={tr(copy.garden.selectionBar.selected, lang)}>
          <div className="synthesis-bar-info">
            <span className="synthesis-count" dir="ltr">
              {formatNumber(selectedNotes.length, lang)}
            </span>
            <div className="synthesis-bar-copy">
              <span className="synthesis-bar-label">
                {tr(copy.garden.selectionBar.selected, lang)}
              </span>
              <span className="synthesis-bar-hint">
                {tr(
                  selectedNotes.length < 2
                    ? copy.garden.selectionBar.hint
                    : copy.synthesis.localNote,
                  lang,
                )}
              </span>
            </div>
          </div>
          <div className="synthesis-bar-actions">
            <button type="button" className="btn btn-ghost btn-small" onClick={clearSelection}>
              <X size={14} strokeWidth={2} aria-hidden="true" />
              {tr(copy.garden.selectionBar.clear, lang)}
            </button>
            <button
              type="button"
              className="btn btn-primary btn-small"
              onClick={() => setDrawerOpen(true)}
            >
              <Feather size={15} strokeWidth={1.9} aria-hidden="true" />
              {tr(copy.garden.selectionBar.compress, lang)}
            </button>
          </div>
        </div>
      ) : null}

      {activeNote ? (
        <NoteModal
          key={activeNote.id}
          note={activeNote}
          notes={notes}
          lang={lang}
          selected={selectedIds.includes(activeNote.id)}
          onToggleSelect={toggleSelect}
          onOpenNote={setActiveNoteId}
          onClose={() => setActiveNoteId(null)}
        />
      ) : null}

      {drawerOpen && selectedNotes.length > 0 ? (
        <SynthesisDrawer notes={selectedNotes} lang={lang} onClose={() => setDrawerOpen(false)} />
      ) : null}
    </section>
  );
}
