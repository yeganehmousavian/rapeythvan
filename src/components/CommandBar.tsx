import { LayoutGrid, Languages, Rows3, Search } from 'lucide-react';
import { copy, navItems, tr, type SectionId } from '../i18n';
import type { Density, Lang } from '../types';

interface CommandBarProps {
  lang: Lang;
  density: Density;
  activeSection: SectionId;
  onToggleLang: () => void;
  onDensityChange: (density: Density) => void;
  onOpenPalette: () => void;
}

export function CommandBar({
  lang,
  density,
  activeSection,
  onToggleLang,
  onDensityChange,
  onOpenPalette,
}: CommandBarProps) {
  return (
    <header className="command-bar">
      <div className="command-bar-inner">
        <a className="brand-lockup" href="#identity" aria-label={tr(copy.command.home, lang)}>
          <span className="brand-sigil" dir="ltr" aria-hidden="true">
            R<span>/</span>
          </span>
          <span className="brand-word" dir="ltr">
            Rapeythvan
          </span>
          <span className="brand-divider" aria-hidden="true">
            //
          </span>
          <span className="brand-person" dir="ltr">
            Y. MOUSAVIAN
          </span>
        </a>

        <nav className="command-nav" aria-label={tr(copy.command.navAria, lang)}>
          {navItems.map((item) => (
            <a
              key={item.id}
              href={`#${item.id}`}
              className={`nav-link${activeSection === item.id ? ' is-active' : ''}`}
              aria-current={activeSection === item.id ? 'location' : undefined}
            >
              <span className="nav-dot" aria-hidden="true" />
              {tr(item.label, lang)}
            </a>
          ))}
        </nav>

        <div className="command-actions">
          <button
            type="button"
            className="command-search"
            onClick={onOpenPalette}
            aria-label={tr(copy.command.searchAria, lang)}
          >
            <Search size={15} strokeWidth={1.8} aria-hidden="true" />
            <span className="command-search-label">{tr(copy.command.search, lang)}</span>
            <kbd dir="ltr">⌘K</kbd>
          </button>

          <div className="density-switch" role="group" aria-label={tr(copy.command.view, lang)}>
            <button
              type="button"
              className={density === 'grid' ? 'is-active' : ''}
              onClick={() => onDensityChange('grid')}
              aria-pressed={density === 'grid'}
              aria-label={tr(copy.command.gridAria, lang)}
              title={tr(copy.command.gridAria, lang)}
            >
              <LayoutGrid size={15} strokeWidth={1.8} aria-hidden="true" />
              <span className="density-label">{tr(copy.command.grid, lang)}</span>
            </button>
            <button
              type="button"
              className={density === 'table' ? 'is-active' : ''}
              onClick={() => onDensityChange('table')}
              aria-pressed={density === 'table'}
              aria-label={tr(copy.command.tableAria, lang)}
              title={tr(copy.command.tableAria, lang)}
            >
              <Rows3 size={15} strokeWidth={1.8} aria-hidden="true" />
              <span className="density-label">{tr(copy.command.table, lang)}</span>
            </button>
          </div>

          <button
            type="button"
            className="lang-switch"
            onClick={onToggleLang}
            aria-label={tr(copy.command.switchLang, lang)}
            title={tr(copy.command.switchLang, lang)}
          >
            <Languages size={15} strokeWidth={1.8} aria-hidden="true" />
            <span dir="ltr">{tr(copy.command.langShort, lang)}</span>
          </button>
        </div>
      </div>
    </header>
  );
}
