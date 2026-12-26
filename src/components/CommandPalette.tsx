import { useEffect, useMemo, useRef, useState } from 'react';
import {
  CornerDownLeft,
  Cpu,
  Film,
  FileText,
  Folder,
  Hash,
  Layers,
  Search,
  X,
} from 'lucide-react';
import { academic, critiques, notes, projects } from '../data';
import { copy, sectionIds, sectionTitles, tr } from '../i18n';
import type { Lang, PaletteItem } from '../types';
import { normalizeText } from '../lib/utils';
import { useBodyScrollLock } from '../hooks/useBodyScrollLock';

interface CommandPaletteProps {
  open: boolean;
  lang: Lang;
  onClose: () => void;
  onSelect: (item: PaletteItem) => void;
}

const typeIcons: Record<PaletteItem['type'], typeof Hash> = {
  section: Hash,
  note: Layers,
  paper: FileText,
  project: Folder,
  critique: Film,
  skill: Cpu,
};

const typeOrder: Record<PaletteItem['type'], number> = {
  section: 0,
  note: 1,
  paper: 2,
  project: 3,
  critique: 4,
  skill: 5,
};

function buildItems(lang: Lang): PaletteItem[] {
  const sectionItems: PaletteItem[] = sectionIds.map((id) => ({
    id: `section-${id}`,
    type: 'section',
    section: id,
    title: sectionTitles[id][lang],
    subtitle: tr(copy.palette.types.section, lang),
    keywords: `${sectionTitles[id].fa} ${sectionTitles[id].en} ${id} section بخش`,
  }));

  const noteItems: PaletteItem[] = notes.map((note) => ({
    id: `note-${note.id}`,
    type: 'note',
    section: 'garden',
    noteId: note.id,
    title: note.title[lang],
    subtitle: `${tr(copy.garden.collections[note.collection], lang)} / ${tr(copy.garden.maturity[note.maturity], lang)}`,
    keywords: [note.title.fa, note.title.en, note.excerpt.fa, note.excerpt.en, note.claim.fa, note.claim.en]
      .concat(note.tags.flatMap((tag) => [tag.fa, tag.en]))
      .join(' '),
  }));

  const paperItems: PaletteItem[] = academic.papers.map((paper) => ({
    id: `paper-${paper.id}`,
    type: 'paper',
    section: 'academic',
    tab: 'papers',
    title: paper.title[lang],
    subtitle: `${paper.domain[lang]} / ${paper.year}`,
    keywords: [paper.title.fa, paper.title.en, paper.abstract.fa, paper.abstract.en, paper.domain.fa, paper.domain.en].join(' '),
  }));

  const projectItems: PaletteItem[] = projects.map((project) => ({
    id: `project-${project.id}`,
    type: 'project',
    section: 'projects',
    title: project.title[lang],
    subtitle: `${tr(copy.projects.status[project.status], lang)} / ${project.track[lang]}`,
    keywords: [project.title.fa, project.title.en, project.summary.fa, project.summary.en, ...project.stack].join(' '),
  }));

  const critiqueItems: PaletteItem[] = critiques.map((critique) => ({
    id: `critique-${critique.id}`,
    type: 'critique',
    section: 'critiques',
    critiqueId: critique.id,
    title: critique.title[lang],
    subtitle: `${tr(copy.critiques.kinds[critique.kind], lang)} / ${critique.year}`,
    keywords: [
      critique.title.fa,
      critique.title.en,
      critique.creator,
      critique.verdict.fa,
      critique.verdict.en,
      ...critique.lenses.flatMap((lens) => [lens.fa, lens.en]),
    ].join(' '),
  }));

  const skillItems: PaletteItem[] = academic.skills.map((skill) => ({
    id: `skill-${skill.id}`,
    type: 'skill',
    section: 'academic',
    tab: 'skills',
    title: lang === 'fa' ? skill.nameFa : skill.name,
    subtitle: `${tr(copy.vault.skillsMeta[skill.category], lang)} / ${tr(skill.levelFa, lang)}`,
    keywords: [skill.name, skill.nameFa, skill.note.fa, skill.note.en].join(' '),
  }));

  return [...sectionItems, ...noteItems, ...paperItems, ...projectItems, ...critiqueItems, ...skillItems];
}

export function CommandPalette({ open, lang, onClose, onSelect }: CommandPaletteProps) {
  const [query, setQuery] = useState('');
  const [activeIndex, setActiveIndex] = useState(0);
  const inputRef = useRef<HTMLInputElement>(null);
  useBodyScrollLock(open);

  const items = useMemo(() => buildItems(lang), [lang]);
  const normalizedQuery = normalizeText(query);

  const results = useMemo(() => {
    if (!normalizedQuery) {
      return items.filter((item) => item.type === 'section' || item.type === 'note').slice(0, 12);
    }
    const terms = normalizedQuery.split(' ').filter(Boolean);
    const matched: { item: PaletteItem; score: number }[] = [];
    for (const item of items) {
      const title = normalizeText(item.title);
      const haystack = normalizeText(
        `${item.title} ${item.subtitle} ${item.keywords} ${tr(copy.palette.types[item.type], lang)}`,
      );
      if (!terms.every((term) => haystack.includes(term))) continue;
      let score = 0;
      if (title === normalizedQuery) score += 100;
      else if (title.startsWith(normalizedQuery)) score += 60;
      else if (title.includes(normalizedQuery)) score += 40;
      matched.push({ item, score: score - typeOrder[item.type] });
    }
    return matched
      .sort((a, b) => b.score - a.score)
      .slice(0, 14)
      .map((entry) => entry.item);
  }, [items, normalizedQuery, lang]);

  useEffect(() => {
    if (!open) return;
    setQuery('');
    setActiveIndex(0);
    const frame = window.requestAnimationFrame(() => inputRef.current?.focus());
    return () => window.cancelAnimationFrame(frame);
  }, [open]);

  useEffect(() => {
    setActiveIndex(0);
  }, [query]);

  useEffect(() => {
    if (!open) return;
    const onKeyDown = (event: KeyboardEvent) => {
      if (event.key === 'Escape') {
        event.preventDefault();
        onClose();
      } else if (event.key === 'ArrowDown') {
        event.preventDefault();
        setActiveIndex((index) => (results.length ? (index + 1) % results.length : 0));
      } else if (event.key === 'ArrowUp') {
        event.preventDefault();
        setActiveIndex((index) =>
          results.length ? (index - 1 + results.length) % results.length : 0,
        );
      } else if (event.key === 'Enter') {
        const item = results[activeIndex];
        if (item) {
          event.preventDefault();
          onSelect(item);
        }
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [open, results, activeIndex, onClose, onSelect]);

  useEffect(() => {
    if (!open) return;
    const active = results[activeIndex];
    if (active) {
      document.getElementById(`palette-option-${active.id}`)?.scrollIntoView({ block: 'nearest' });
    }
  }, [activeIndex, results, open]);

  if (!open) return null;

  return (
    <div
      className="overlay palette-overlay"
      onMouseDown={(event) => {
        if (event.target === event.currentTarget) onClose();
      }}
    >
      <div className="palette" role="dialog" aria-modal="true" aria-labelledby="palette-title">
        <div className="palette-head">
          <Search size={18} strokeWidth={1.8} aria-hidden="true" />
          <label id="palette-title" className="sr-only" htmlFor="palette-input">
            {tr(copy.palette.title, lang)}
          </label>
          <input
            ref={inputRef}
            id="palette-input"
            className="palette-input"
            type="text"
            value={query}
            onChange={(event) => setQuery(event.target.value)}
            placeholder={tr(copy.palette.placeholder, lang)}
            autoComplete="off"
            spellCheck={false}
            role="combobox"
            aria-expanded="true"
            aria-controls="palette-results"
            aria-autocomplete="list"
            aria-activedescendant={
              results[activeIndex] ? `palette-option-${results[activeIndex].id}` : undefined
            }
          />
          <button
            type="button"
            className="icon-button palette-close"
            onClick={onClose}
            aria-label={tr(copy.common.close, lang)}
          >
            <X size={18} strokeWidth={1.8} aria-hidden="true" />
          </button>
        </div>

        <div className="palette-results" id="palette-results" role="listbox" aria-label={tr(copy.palette.title, lang)}>
          {results.length === 0 ? (
            <div className="palette-empty">
              <span className="palette-empty-icon" aria-hidden="true">
                <Search size={20} strokeWidth={1.6} />
              </span>
              <p className="palette-empty-title">{tr(copy.palette.noResults, lang)}</p>
              <p className="palette-empty-hint">{tr(copy.palette.noResultsHint, lang)}</p>
            </div>
          ) : (
            results.map((item, index) => {
              const Icon = typeIcons[item.type];
              const active = index === activeIndex;
              return (
                <button
                  key={item.id}
                  id={`palette-option-${item.id}`}
                  type="button"
                  role="option"
                  aria-selected={active}
                  className={`palette-option${active ? ' is-active' : ''}`}
                  onMouseEnter={() => setActiveIndex(index)}
                  onClick={() => onSelect(item)}
                >
                  <span className="palette-option-icon" aria-hidden="true">
                    <Icon size={16} strokeWidth={1.7} />
                  </span>
                  <span className="palette-option-main">
                    <span className="palette-option-title">{item.title}</span>
                    <span className="palette-option-sub">{item.subtitle}</span>
                  </span>
                  <span className="palette-option-type mono-label">
                    {tr(copy.palette.types[item.type], lang)}
                  </span>
                  <CornerDownLeft size={14} strokeWidth={1.8} className="palette-option-enter" aria-hidden="true" />
                </button>
              );
            })
          )}
        </div>

        <div className="palette-foot">
          <div className="palette-hints">
            <span>
              <kbd>↑</kbd>
              <kbd>↓</kbd>
              {tr(copy.palette.hintNavigate, lang)}
            </span>
            <span>
              <kbd>↵</kbd>
              {tr(copy.palette.hintOpen, lang)}
            </span>
            <span>
              <kbd>esc</kbd>
              {tr(copy.palette.hintClose, lang)}
            </span>
          </div>
          <span className="mono-label palette-count">
            {results.length} {tr(copy.palette.resultsCount, lang)}
          </span>
        </div>
      </div>
    </div>
  );
}
