import { ArrowUpRight, CircleDot, Lock, Terminal } from 'lucide-react';
import { GithubIcon } from './BrandIcons';
import { projects } from '../data';
import { copy, tr } from '../i18n';
import type { Density, Lang } from '../types';
import { formatNumber, padIndex } from '../lib/utils';
import { CornerMarks, SectionIntro } from './ui';

export function ProjectsLab({ lang, density }: { lang: Lang; density: Density }) {
  const queued = projects.filter((project) => project.status === 'queued').length;
  const shipped = projects.filter((project) => project.status === 'shipped').length;

  return (
    <section id="projects" className="section section-projects" aria-labelledby="projects-title">
      <div className="container">
        <SectionIntro
          id="projects-title"
          index="02"
          eyebrow={tr(copy.projects.eyebrow, lang)}
          title={tr(copy.projects.title, lang)}
          description={tr(copy.projects.description, lang)}
        >
          <div className="section-stat-pair">
            <div>
              <span className="stat-number">{formatNumber(queued, lang)}</span>
              <span className="mono-label">{tr(copy.projects.queueLabel, lang)}</span>
            </div>
            <span className="stat-slash" aria-hidden="true">
              /
            </span>
            <div>
              <span className="stat-number stat-number-green">{formatNumber(shipped, lang)}</span>
              <span className="mono-label">{tr(copy.projects.shippedLabel, lang)}</span>
            </div>
          </div>
        </SectionIntro>

        <div className="projects-empty">
          <span className="projects-empty-icon" aria-hidden="true">
            <Terminal size={22} strokeWidth={1.6} />
          </span>
          <div className="projects-empty-copy">
            <p className="projects-empty-title">{tr(copy.projects.emptyTitle, lang)}</p>
            <p className="projects-empty-text">{tr(copy.projects.emptyText, lang)}</p>
          </div>
          <span className="projects-empty-code mono-label" dir="ltr">
            QUEUE {padIndex(queued, 'en')} / {padIndex(projects.length, 'en')}
          </span>
        </div>

        {density === 'grid' ? (
          <div className="project-grid">
            {projects.map((project, index) => (
              <article className={`project-card status-${project.status}`} key={project.id}>
                <CornerMarks />
                <header className="project-card-head">
                  <span className="project-slot mono-label" dir="ltr">
                    PRJ-{padIndex(index + 1, 'en')}
                  </span>
                  <span className="project-status">
                    <CircleDot size={11} strokeWidth={2} aria-hidden="true" />
                    {tr(copy.projects.status[project.status], lang)}
                  </span>
                </header>

                <div className="project-plate" aria-hidden="true">
                  <span className="project-plate-num" dir="ltr">
                    {padIndex(index + 1, 'en')}
                  </span>
                  <span className="project-plate-label mono-label" dir="ltr">
                    BUILD SLOT / QUEUED
                  </span>
                  <svg viewBox="0 0 280 90" className="project-plate-svg">
                    <path d="M0 66 H54 V28 H118 V54 H176 V20 H232 V66 H280" />
                    <circle cx="54" cy="66" r="3.5" />
                    <circle cx="118" cy="28" r="3.5" />
                    <circle cx="176" cy="54" r="3.5" />
                    <circle cx="232" cy="20" r="3.5" />
                  </svg>
                </div>

                <div className="project-card-body">
                  <span className="project-track mono-label">{project.track[lang]}</span>
                  <h3 className="project-title">{project.title[lang]}</h3>
                  <p className="project-summary">{project.summary[lang]}</p>
                  <div className="project-stack" aria-label={tr(copy.projects.stackLabel, lang)}>
                    {project.stack.map((item) => (
                      <span className="mini-tag" key={item} dir="ltr">
                        {item}
                      </span>
                    ))}
                  </div>
                </div>

                <footer className="project-card-foot">
                  {project.repo ? (
                    <a
                      className="project-repo project-repo-ready"
                      href={project.repo}
                      target="_blank"
                      rel="noopener noreferrer"
                    >
                      <GithubIcon size={13} strokeWidth={1.7} aria-hidden="true" />
                      {tr(copy.projects.repoOpen, lang)}
                      <ArrowUpRight size={13} strokeWidth={1.8} aria-hidden="true" />
                    </a>
                  ) : (
                    <span className="project-repo is-pending">
                      <Lock size={12} strokeWidth={1.7} aria-hidden="true" />
                      {tr(copy.projects.repoPending, lang)}
                    </span>
                  )}
                  <span className="project-eta mono-label">{project.eta[lang]}</span>
                </footer>
              </article>
            ))}
          </div>
        ) : (
          <div className="table-scroll">
            <table className="data-table projects-table">
              <thead>
                <tr>
                  <th scope="col">{tr(copy.projects.slot, lang)}</th>
                  <th scope="col">{tr(copy.projects.table.project, lang)}</th>
                  <th scope="col">{tr(copy.projects.table.track, lang)}</th>
                  <th scope="col">{tr(copy.projects.table.stack, lang)}</th>
                  <th scope="col">{tr(copy.projects.table.status, lang)}</th>
                  <th scope="col">{tr(copy.projects.repoLabel, lang)}</th>
                </tr>
              </thead>
              <tbody>
                {projects.map((project, index) => (
                  <tr key={project.id}>
                    <td>
                      <span className="code-badge" dir="ltr">
                        PRJ-{padIndex(index + 1, 'en')}
                      </span>
                    </td>
                    <th scope="row">
                      <span className="table-title">{project.title[lang]}</span>
                      <span className="table-sub">{project.summary[lang]}</span>
                    </th>
                    <td>{project.track[lang]}</td>
                    <td>
                      <div className="topic-list">
                        {project.stack.map((item) => (
                          <span className="mini-tag" key={item} dir="ltr">
                            {item}
                          </span>
                        ))}
                      </div>
                    </td>
                    <td>
                      <span className={`status-badge status-${project.status}`}>
                        <span className="status-badge-dot" aria-hidden="true" />
                        {tr(copy.projects.status[project.status], lang)}
                      </span>
                    </td>
                    <td>
                      {project.repo ? (
                        <a
                          className="table-link"
                          href={project.repo}
                          target="_blank"
                          rel="noopener noreferrer"
                        >
                          {tr(copy.projects.repoOpen, lang)}
                          <ArrowUpRight size={13} aria-hidden="true" />
                        </a>
                      ) : (
                        <span className="project-repo is-pending">
                          <Lock size={12} aria-hidden="true" />
                          {tr(copy.projects.repoPending, lang)}
                        </span>
                      )}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>
    </section>
  );
}
