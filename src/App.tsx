import { useCallback, useEffect, useState } from 'react';
import { CommandBar } from './components/CommandBar';
import { CommandPalette } from './components/CommandPalette';
import { ContactMatrix } from './components/ContactMatrix';
import { CritiqueArchive } from './components/CritiqueArchive';
import { Footer } from './components/Footer';
import { Hero } from './components/Hero';
import { KnowledgeGarden } from './components/KnowledgeGarden';
import { ProjectsLab } from './components/ProjectsLab';
import { AcademicVault } from './components/AcademicVault';
import { academic, critiques, notes, projects } from './data';
import { copy, sectionIds, tr, type SectionId } from './i18n';
import type { Density, Lang, PaletteItem } from './types';
import { readStored, writeStored } from './lib/utils';

export default function App() {
  const [lang, setLang] = useState<Lang>(() =>
    readStored<Lang>('rv-lang', ['fa', 'en'] as const, 'fa'),
  );
  const [density, setDensity] = useState<Density>(() =>
    readStored<Density>('rv-density', ['grid', 'table'] as const, 'grid'),
  );
  const [paletteOpen, setPaletteOpen] = useState(false);
  const [activeSection, setActiveSection] = useState<SectionId>('identity');

  useEffect(() => {
    document.documentElement.lang = lang;
    document.documentElement.dir = lang === 'fa' ? 'rtl' : 'ltr';
    document.title =
      lang === 'fa'
        ? 'Rapeythvan — یگانه موسویان | آرشیو پژوهشی'
        : 'Rapeythvan — Yeganeh Mousavian | Research Archive';
    writeStored('rv-lang', lang);
  }, [lang]);

  useEffect(() => {
    writeStored('rv-density', density);
  }, [density]);

  useEffect(() => {
    const onKeyDown = (event: KeyboardEvent) => {
      if ((event.metaKey || event.ctrlKey) && event.key.toLowerCase() === 'k') {
        event.preventDefault();
        setPaletteOpen((open) => !open);
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, []);

  useEffect(() => {
    const onScroll = () => {
      const probe = window.scrollY + Math.min(window.innerHeight * 0.35, 280);
      let current: SectionId = 'identity';
      for (const id of sectionIds) {
        const element = document.getElementById(id);
        if (!element) continue;
        const top = element.getBoundingClientRect().top + window.scrollY;
        if (top <= probe) current = id;
      }
      setActiveSection(current);
    };
    onScroll();
    window.addEventListener('scroll', onScroll, { passive: true });
    window.addEventListener('resize', onScroll);
    return () => {
      window.removeEventListener('scroll', onScroll);
      window.removeEventListener('resize', onScroll);
    };
  }, []);

  const handlePaletteSelect = useCallback((item: PaletteItem) => {
    setPaletteOpen(false);
    window.setTimeout(() => {
      document.getElementById(item.section)?.scrollIntoView({ behavior: 'smooth', block: 'start' });
      if (item.tab) {
        window.setTimeout(() => {
          window.dispatchEvent(new CustomEvent('rv:set-tab', { detail: item.tab }));
        }, 320);
      }
      if (item.noteId) {
        window.setTimeout(() => {
          window.dispatchEvent(new CustomEvent('rv:open-note', { detail: item.noteId }));
        }, 460);
      }
      if (item.critiqueId) {
        window.setTimeout(() => {
          window.dispatchEvent(new CustomEvent('rv:open-critique', { detail: item.critiqueId }));
        }, 460);
      }
    }, 40);
  }, []);

  const closePalette = useCallback(() => setPaletteOpen(false), []);
  const toggleLang = useCallback(() => setLang((current) => (current === 'fa' ? 'en' : 'fa')), []);

  return (
    <div className="app-shell">
      <a className="skip-link" href="#main-content">
        {tr(copy.command.skip, lang)}
      </a>

      <CommandBar
        lang={lang}
        density={density}
        activeSection={activeSection}
        onToggleLang={toggleLang}
        onDensityChange={setDensity}
        onOpenPalette={() => setPaletteOpen(true)}
      />

      <main id="main-content" className="site-main">
        <Hero
          lang={lang}
          counts={{
            notes: notes.length,
            papers: academic.papers.length,
            projects: projects.filter((project) => project.status === 'queued').length,
            critiques: critiques.length,
          }}
        />
        <AcademicVault lang={lang} />
        <ProjectsLab lang={lang} density={density} />
        <KnowledgeGarden lang={lang} density={density} />
        <CritiqueArchive lang={lang} density={density} />
        <ContactMatrix lang={lang} />
      </main>

      <Footer lang={lang} />

      <CommandPalette
        open={paletteOpen}
        lang={lang}
        onClose={closePalette}
        onSelect={handlePaletteSelect}
      />
    </div>
  );
}
