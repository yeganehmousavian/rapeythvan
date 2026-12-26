import { useEffect, useMemo, useState, type KeyboardEvent } from 'react';
import {
  ArrowUpRight,
  BookOpen,
  CheckCircle2,
  Circle,
  Cpu,
  FileText,
  GraduationCap,
  Layers,
  Trophy,
} from 'lucide-react';
import { academic } from '../data';
import { copy, paperStatusLabels, recordStatusLabels, tr } from '../i18n';
import type { Lang, SkillCategory } from '../types';
import { formatNumber, padIndex } from '../lib/utils';
import { CornerMarks, SectionIntro } from './ui';

type VaultTab = 'achievements' | 'skills' | 'papers' | 'coursework';
type SkillFilter = 'all' | SkillCategory;

const tabKeys: VaultTab[] = ['achievements', 'skills', 'papers', 'coursework'];
const skillFilters: SkillFilter[] = ['all', 'core', 'systems', 'research', 'languages'];

function slug(value: string): string {
  return value.toLowerCase().replace(/\s+/g, '-');
}

function AchievementsPanel({ lang }: { lang: Lang }) {
  return (
    <div className="achievement-grid">
      {academic.achievements.map((item, index) => (
        <article className="achievement-card" key={item.id}>
          <CornerMarks />
          <div className="achievement-head">
            <span className="achievement-icon" aria-hidden="true">
              <Trophy size={18} strokeWidth={1.6} />
            </span>
            <span className="mono-label" dir="ltr">
              ACH-{padIndex(index + 1, 'en')}
            </span>
            <span className="meta-pill">{item.year[lang]}</span>
          </div>
          <h3 className="achievement-title">{item.title[lang]}</h3>
          <p className="achievement-org">{item.organization[lang]}</p>
          <p className="achievement-summary">{item.summary[lang]}</p>
          <div className="achievement-foot">
            <span className={`status-badge status-${slug(item.status)}`}>
              <span className="status-badge-dot" aria-hidden="true" />
              {tr(recordStatusLabels[item.status], lang)}
            </span>
            <span className="mono-label">{tr(copy.vault.record, lang)}</span>
          </div>
        </article>
      ))}
    </div>
  );
}

function SkillsPanel({ lang }: { lang: Lang }) {
  const [filter, setFilter] = useState<SkillFilter>('all');
  const visibleSkills = useMemo(
    () =>
      filter === 'all'
        ? academic.skills
        : academic.skills.filter((skill) => skill.category === filter),
    [filter],
  );

  return (
    <div className="skills-panel">
      <div className="panel-toolbar">
        <p className="panel-count">
          <strong>{formatNumber(visibleSkills.length, lang)}</strong>{' '}
          {tr(copy.vault.skillCount, lang)}
        </p>
        <div className="chip-row" role="group" aria-label={tr(copy.vault.skillsFilterAria, lang)}>
          {skillFilters.map((key) => {
            const label = key === 'all' ? copy.garden.all : copy.vault.skillsMeta[key];
            return (
              <button
                key={key}
                type="button"
                className={`filter-chip${filter === key ? ' is-active' : ''}`}
                aria-pressed={filter === key}
                onClick={() => setFilter(key)}
              >
                {tr(label, lang)}
              </button>
            );
          })}
        </div>
      </div>

      <div className="skills-matrix">
        {visibleSkills.map((skill) => {
          const name = lang === 'fa' ? skill.nameFa : skill.name;
          return (
            <div className="skill-row" key={skill.id}>
              <div className="skill-ident">
                <span className="skill-name" dir={lang === 'en' || skill.id === 'skill-python' || skill.id === 'skill-cpp' || skill.id === 'skill-ai' || skill.id === 'skill-git' || skill.id === 'skill-algorithmic' ? 'ltr' : undefined}>
                  {name}
                </span>
                <span className="skill-note">{skill.note[lang]}</span>
              </div>
              <span className="skill-category mono-label">{tr(copy.vault.skillsMeta[skill.category], lang)}</span>
              <div className="skill-meter" aria-hidden="true">
                <span className="skill-meter-fill" style={{ width: `${skill.value}%` }} />
                <span className="skill-meter-ticks" />
              </div>
              <div className="skill-level">
                <span className="skill-level-label">{tr(skill.levelFa, lang)}</span>
                <span className="skill-level-value" dir="ltr">
                  {formatNumber(skill.value, lang)}%
                </span>
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
}

function PapersPanel({ lang }: { lang: Lang }) {
  return (
    <div className="paper-list">
      {academic.papers.map((paper, index) => (
        <article className="paper-card" key={paper.id}>
          <div className="paper-rail">
            <span className="paper-index mono-label" dir="ltr">
              PAPER / {padIndex(index + 1, 'en')}
            </span>
            <span className="paper-year mono-label" dir="ltr">
              {paper.year}
            </span>
            <span className={`status-badge status-${slug(paper.status)}`}>
              <span className="status-badge-dot" aria-hidden="true" />
              {tr(paperStatusLabels[paper.status], lang)}
            </span>
          </div>

          <div className="paper-main">
            <div className="paper-meta">
              <span className="mono-label paper-domain">{paper.domain[lang]}</span>
              <span className="paper-meta-sep" aria-hidden="true">
                /
              </span>
              <span>{paper.venue[lang]}</span>
            </div>
            <h3 className="paper-title">{paper.title[lang]}</h3>
            <p className="paper-abstract">{paper.abstract[lang]}</p>

            <div className="paper-progress">
              <div className="paper-progress-head">
                <span className="mono-label">{tr(copy.vault.progress, lang)}</span>
                <span className="paper-progress-value" dir="ltr">
                  {formatNumber(paper.progress, lang)}%
                </span>
              </div>
              <div
                className="progress-track"
                role="progressbar"
                aria-label={tr(copy.vault.progress, lang)}
                aria-valuemin={0}
                aria-valuemax={100}
                aria-valuenow={paper.progress}
              >
                <span style={{ width: `${paper.progress}%` }} />
              </div>
            </div>
          </div>

          <dl className="paper-links">
            <div>
              <dt className="mono-label">{tr(copy.vault.doi, lang)}</dt>
              <dd>
                <span className={`meta-badge${paper.doi ? ' is-ready' : ' is-pending'}`}>
                  {paper.doi ? <CheckCircle2 size={12} aria-hidden="true" /> : <Circle size={12} aria-hidden="true" />}
                  <span dir="ltr">{paper.doi ?? tr(copy.vault.placeholder, lang)}</span>
                </span>
              </dd>
            </div>
            <div>
              <dt className="mono-label">{tr(copy.vault.pdf, lang)}</dt>
              <dd>
                <span className={`meta-badge${paper.pdf ? ' is-ready' : ' is-pending'}`}>
                  {paper.pdf ? <CheckCircle2 size={12} aria-hidden="true" /> : <Circle size={12} aria-hidden="true" />}
                  <span>{paper.pdf ? tr(copy.vault.workingPaper, lang) : tr(copy.vault.placeholder, lang)}</span>
                </span>
              </dd>
            </div>
            <div className="paper-links-foot">
              <BookOpen size={13} strokeWidth={1.7} aria-hidden="true" />
              <span className="mono-label">{tr(copy.vault.workingPaper, lang)}</span>
            </div>
          </dl>
        </article>
      ))}
    </div>
  );
}

function CourseworkPanel({ lang }: { lang: Lang }) {
  const meta = academic.meta;
  return (
    <div className="coursework-panel">
      <div className="cv-card">
        <div className="cv-lead">
          <span className="mono-label">{tr(copy.vault.cvHeadline, lang)}</span>
          <p className="cv-headline">{meta.cvHeadline[lang]}</p>
          <p className="cv-summary">{meta.cvSummary[lang]}</p>
        </div>
        <dl className="cv-facts">
          <div>
            <dt className="mono-label">{tr(copy.vault.cvDegree, lang)}</dt>
            <dd>{meta.degree[lang]}</dd>
          </div>
          <div>
            <dt className="mono-label">{tr(copy.vault.cvLanguages, lang)}</dt>
            <dd>{meta.languages[lang]}</dd>
          </div>
          <div>
            <dt className="mono-label">{tr(copy.vault.cvFocus, lang)}</dt>
            <dd>{tr(copy.vault.cvFocusValue, lang)}</dd>
          </div>
        </dl>
      </div>

      <div className="table-scroll">
        <table className="data-table course-table">
          <thead>
            <tr>
              <th scope="col">{tr(copy.vault.table.code, lang)}</th>
              <th scope="col">{tr(copy.vault.table.course, lang)}</th>
              <th scope="col">{tr(copy.vault.table.track, lang)}</th>
              <th scope="col">{tr(copy.vault.table.term, lang)}</th>
              <th scope="col">{tr(copy.vault.table.status, lang)}</th>
              <th scope="col">{tr(copy.vault.table.topics, lang)}</th>
            </tr>
          </thead>
          <tbody>
            {academic.coursework.map((course) => (
              <tr key={course.id}>
                <td>
                  <span className="code-badge" dir="ltr">
                    {course.code}
                  </span>
                </td>
                <th scope="row">{course.title[lang]}</th>
                <td>{course.track[lang]}</td>
                <td>{course.year[lang]}</td>
                <td>
                  <span className={`status-badge status-${slug(course.status)}`}>
                    <span className="status-badge-dot" aria-hidden="true" />
                    {tr(recordStatusLabels[course.status], lang)}
                  </span>
                </td>
                <td>
                  <div className="topic-list">
                    {course.topics.map((topic) => (
                      <span className="mini-tag" key={topic} dir="ltr">
                        {topic}
                      </span>
                    ))}
                  </div>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
}

export function AcademicVault({ lang }: { lang: Lang }) {
  const [activeTab, setActiveTab] = useState<VaultTab>('achievements');

  useEffect(() => {
    const onSetTab = (event: Event) => {
      const value = (event as CustomEvent<string>).detail;
      if (tabKeys.includes(value as VaultTab)) setActiveTab(value as VaultTab);
    };
    window.addEventListener('rv:set-tab', onSetTab);
    return () => window.removeEventListener('rv:set-tab', onSetTab);
  }, []);

  // Keep the selected tab visible inside the horizontal strip, especially on mobile.
  useEffect(() => {
    const tab = document.getElementById(`vault-tab-${activeTab}`);
    const strip = tab?.parentElement;
    if (!tab || !strip) return;
    const tabRect = tab.getBoundingClientRect();
    const stripRect = strip.getBoundingClientRect();
    const leftDelta = tabRect.left - stripRect.left;
    const rightDelta = tabRect.right - stripRect.right;
    if (leftDelta < 0) strip.scrollLeft += leftDelta;
    else if (rightDelta > 0) strip.scrollLeft += rightDelta;
  }, [activeTab, lang]);

  const handleTabKeyDown = (event: KeyboardEvent<HTMLButtonElement>, currentKey: VaultTab) => {
    const index = tabKeys.indexOf(currentKey);
    let nextIndex: number | null = null;
    if (event.key === 'ArrowRight') nextIndex = (index + (lang === 'fa' ? -1 : 1) + tabKeys.length) % tabKeys.length;
    else if (event.key === 'ArrowLeft') nextIndex = (index + (lang === 'fa' ? 1 : -1) + tabKeys.length) % tabKeys.length;
    else if (event.key === 'Home') nextIndex = 0;
    else if (event.key === 'End') nextIndex = tabKeys.length - 1;
    if (nextIndex === null) return;
    event.preventDefault();
    const next = tabKeys[nextIndex];
    setActiveTab(next);
    window.requestAnimationFrame(() => document.getElementById(`vault-tab-${next}`)?.focus());
  };

  const tabs: { key: VaultTab; label: string; count: number; icon: typeof Trophy }[] = [
    { key: 'achievements', label: tr(copy.vault.tabs.achievements, lang), count: academic.achievements.length, icon: Trophy },
    { key: 'skills', label: tr(copy.vault.tabs.skills, lang), count: academic.skills.length, icon: Cpu },
    { key: 'papers', label: tr(copy.vault.tabs.papers, lang), count: academic.papers.length, icon: FileText },
    { key: 'coursework', label: tr(copy.vault.tabs.coursework, lang), count: academic.coursework.length, icon: GraduationCap },
  ];

  return (
    <section id="academic" className="section section-vault" aria-labelledby="academic-title">
      <div className="container">
        <SectionIntro
          id="academic-title"
          index="01"
          eyebrow={tr(copy.vault.eyebrow, lang)}
          title={tr(copy.vault.title, lang)}
          description={tr(copy.vault.description, lang)}
        >
          <div className="section-aside-badge">
            <Layers size={16} strokeWidth={1.6} aria-hidden="true" />
            <span className="mono-label" dir="ltr">
              VAULT / 04 MODULES
            </span>
            <ArrowUpRight size={16} strokeWidth={1.6} aria-hidden="true" />
          </div>
        </SectionIntro>

        <div className="vault-frame">
          <div className="vault-tabs" role="tablist" aria-label={tr(copy.vault.tabsAria, lang)}>
            {tabs.map((tab) => {
              const Icon = tab.icon;
              const selected = activeTab === tab.key;
              return (
                <button
                  key={tab.key}
                  id={`vault-tab-${tab.key}`}
                  type="button"
                  role="tab"
                  aria-selected={selected}
                  aria-controls={`vault-panel-${tab.key}`}
                  tabIndex={selected ? 0 : -1}
                  className={`vault-tab${selected ? ' is-active' : ''}`}
                  onClick={() => setActiveTab(tab.key)}
                  onKeyDown={(event) => handleTabKeyDown(event, tab.key)}
                >
                  <Icon size={16} strokeWidth={1.7} aria-hidden="true" />
                  <span className="vault-tab-label">{tab.label}</span>
                  <span className="vault-tab-count" dir="ltr">
                    {padIndex(tab.count, 'en')}
                  </span>
                </button>
              );
            })}
            <span className="vault-tabs-meta mono-label" dir="ltr">
              RAPEYTHVAN / RECORD / 2026
            </span>
          </div>

          <div
            className="vault-panel"
            id={`vault-panel-${activeTab}`}
            role="tabpanel"
            aria-labelledby={`vault-tab-${activeTab}`}
            tabIndex={0}
            key={activeTab}
          >
            {activeTab === 'achievements' ? <AchievementsPanel lang={lang} /> : null}
            {activeTab === 'skills' ? <SkillsPanel lang={lang} /> : null}
            {activeTab === 'papers' ? <PapersPanel lang={lang} /> : null}
            {activeTab === 'coursework' ? <CourseworkPanel lang={lang} /> : null}
          </div>

          <div className="vault-note">
            <span className="vault-note-dot" aria-hidden="true" />
            <span>{tr(copy.vault.sourceNote, lang)}</span>
          </div>
        </div>
      </div>
    </section>
  );
}
