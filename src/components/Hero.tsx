import { ArrowDownRight, ArrowUpLeft, Braces, CircleDot, Cpu, Network, Radio } from 'lucide-react';
import { copy, tr } from '../i18n';
import { profile } from '../data';
import type { Lang } from '../types';
import { formatNumber } from '../lib/utils';
import { CornerMarks } from './ui';

interface HeroProps {
  lang: Lang;
  counts: { notes: number; papers: number; projects: number; critiques: number };
}

const coreSkills = ['Algorithmic Thinking', 'Python', 'C++', 'AI'];

const skillLabels: Record<string, { fa: string; en: string }> = {
  'Algorithmic Thinking': { fa: 'تفکر الگوریتمی', en: 'Algorithmic Thinking' },
  Python: { fa: 'Python', en: 'Python' },
  'C++': { fa: 'C++', en: 'C++' },
  AI: { fa: 'AI', en: 'AI' },
};

function CircuitPlate({ lang }: { lang: Lang }) {
  return (
    <svg
      className="circuit-plate"
      viewBox="0 0 360 300"
      role="img"
      aria-label={`${tr(copy.hero.plateTitle, lang)} — ${tr(copy.hero.plateNote, lang)}`}
    >
      <defs>
        <pattern id="hero-grid" width="20" height="20" patternUnits="userSpaceOnUse">
          <path d="M 20 0 L 0 0 0 20" fill="none" stroke="#1E2622" strokeWidth="0.8" />
        </pattern>
        <linearGradient id="hero-sweep" x1="0" y1="0" x2="1" y2="1">
          <stop offset="0" stopColor="#D9FF00" stopOpacity="0.16" />
          <stop offset="1" stopColor="#D9FF00" stopOpacity="0" />
        </linearGradient>
      </defs>
      <rect width="360" height="300" fill="url(#hero-grid)" />
      <rect width="360" height="300" fill="url(#hero-sweep)" />
      <g stroke="#D9FF00" strokeWidth="1.2" fill="none" opacity="0.85">
        <path d="M40 58 H132 V112 H184" />
        <path d="M40 242 H102 V196 H160" />
        <path d="M320 56 H248 V104 H210" />
        <path d="M320 246 H268 V204 H224" />
        <path d="M184 112 V148" />
        <path d="M160 196 L176 166" />
        <path d="M210 104 L196 136" />
        <path d="M224 204 L190 168" />
      </g>
      <g stroke="#00FF88" strokeWidth="1" opacity="0.55">
        <path d="M12 150 H74 V150 H112" strokeDasharray="3 5" />
        <path d="M348 150 H302 V150 H250" strokeDasharray="3 5" />
      </g>
      <circle cx="180" cy="150" r="86" fill="#090B0A" fillOpacity="0.6" stroke="#1E2622" strokeWidth="1" />
      <circle cx="180" cy="150" r="68" fill="none" stroke="#D9FF00" strokeOpacity="0.35" strokeWidth="1" strokeDasharray="2 6" />
      <circle cx="180" cy="150" r="94" fill="none" stroke="#1E2622" strokeWidth="1" />
      <path d="M180 44 V62 M180 238 V256 M74 150 H92 M268 150 H286" stroke="#D9FF00" strokeWidth="1.4" />
      <text
        x="180"
        y="168"
        textAnchor="middle"
        className="plate-monogram"
        fill="#D9FF00"
        fontSize="62"
        fontWeight="800"
        letterSpacing="-4"
        style={{ fontFamily: "'JetBrains Mono Variable', monospace" }}
      >
        YM
      </text>
      <text
        x="180"
        y="190"
        textAnchor="middle"
        fill="#84918B"
        fontSize="8"
        letterSpacing="2.5"
        style={{ fontFamily: "'JetBrains Mono Variable', monospace" }}
      >
        RAPEYTHVAN / 1385
      </text>
      {[
        [40, 58],
        [40, 242],
        [320, 56],
        [320, 246],
        [184, 112],
        [160, 196],
        [210, 104],
        [224, 204],
      ].map(([cx, cy], index) => (
        <g key={`${cx}-${cy}`}>
          <circle cx={cx} cy={cy} r="5.5" fill="#090B0A" stroke="#D9FF00" strokeWidth="1.4" />
          <circle cx={cx} cy={cy} r="2" fill={index % 3 === 0 ? '#00FF88' : '#D9FF00'} />
        </g>
      ))}
      <g fill="#84918B" fontSize="7.5" letterSpacing="1.4" style={{ fontFamily: "'JetBrains Mono Variable', monospace" }}>
        <text x="14" y="24">NODE_01</text>
        <text x="286" y="24">SIG_OK</text>
        <text x="14" y="288">CS / RESEARCH</text>
        <text x="274" y="288">FA / EN</text>
      </g>
    </svg>
  );
}

export function Hero({ lang, counts }: HeroProps) {
  const telemetry = [
    { index: '01', label: tr(copy.hero.telemetry.notes, lang), value: counts.notes, icon: Network },
    { index: '02', label: tr(copy.hero.telemetry.papers, lang), value: counts.papers, icon: Braces },
    { index: '03', label: tr(copy.hero.telemetry.projects, lang), value: counts.projects, icon: Cpu },
    { index: '04', label: tr(copy.hero.telemetry.critiques, lang), value: counts.critiques, icon: Radio },
  ];

  return (
    <section id="identity" className="hero" aria-labelledby="hero-title">
      <div className="hero-backdrop" aria-hidden="true" />
      <div className="container hero-inner">
        <div className="hero-grid">
          <div className="hero-copy">
            <div className="hero-kicker-row">
              <span className="hero-status">
                <span className="status-dot" aria-hidden="true" />
                {tr(copy.hero.status, lang)}
              </span>
              <span className="hero-kicker">{tr(copy.hero.kicker, lang)}</span>
            </div>

            <h1 id="hero-title" className="hero-brand" dir="ltr" aria-label="Rapeythvan">
              RAPE<span className="hero-brand-accent">Y</span>THVAN
            </h1>

            <div className="hero-name-row">
              <span className="hero-name-primary">{profile.name[lang]}</span>
              <span className="hero-name-sep" aria-hidden="true">
                //
              </span>
              <span className="hero-name-latin" dir="ltr">
                {profile.nameLatin}
              </span>
            </div>

            <p className="hero-intro">{tr(copy.hero.intro, lang)}</p>
            <p className="hero-bio">{profile.bio[lang]}</p>

            <div className="hero-tags" aria-label={tr(copy.hero.skillsLabel, lang)}>
              <span className="tag-prefix mono-label">{tr(copy.hero.skillsLabel, lang)}</span>
              {coreSkills.map((skill) => (
                <span className="tag tag-acid" key={skill} dir={skill === 'C++' || skill === 'AI' || skill === 'Python' ? 'ltr' : undefined}>
                  <CircleDot size={10} strokeWidth={2} aria-hidden="true" />
                  {skillLabels[skill][lang]}
                </span>
              ))}
            </div>

            <div className="hero-actions">
              <a className="btn btn-primary" href="#academic">
                {tr(copy.hero.ctaArchive, lang)}
                <ArrowDownRight size={17} strokeWidth={2} className="btn-icon-forward" aria-hidden="true" />
              </a>
              <button
                type="button"
                className="btn btn-ghost"
                onClick={() => window.dispatchEvent(new CustomEvent('rv:demo-synthesis'))}
              >
                {tr(copy.hero.ctaStudio, lang)}
                <ArrowUpLeft size={16} strokeWidth={2} className="btn-icon-back" aria-hidden="true" />
              </button>
            </div>
          </div>

          <aside className="hero-dossier" aria-label={tr(copy.hero.dossierLabel, lang)}>
            <CornerMarks />
            <div className="dossier-head">
              <span className="mono-label">{tr(copy.hero.dossierCode, lang)}</span>
              <span className="dossier-live">
                <span className="status-dot" aria-hidden="true" />
                LIVE
              </span>
            </div>
            <div className="dossier-plate-wrap">
              <CircuitPlate lang={lang} />
            </div>
            <div className="dossier-caption">
              <div>
                <span className="dossier-caption-title">{tr(copy.hero.plateTitle, lang)}</span>
                <span className="dossier-caption-note">{tr(copy.hero.plateNote, lang)}</span>
              </div>
              <span className="dossier-corner-code" dir="ltr">
                [YM·06]
              </span>
            </div>
            <dl className="dossier-meta">
              <div>
                <dt className="mono-label">{tr(copy.hero.birthLabel, lang)}</dt>
                <dd>{profile.birth[lang]}</dd>
              </div>
              <div>
                <dt className="mono-label">{tr(copy.hero.focusLabel, lang)}</dt>
                <dd className="dossier-focus">
                  {profile.focus.map((item) => (
                    <span key={item.en}>{item[lang]}</span>
                  ))}
                </dd>
              </div>
            </dl>
          </aside>
        </div>

        <div className="telemetry" aria-label={tr(copy.hero.telemetryLabel, lang)}>
          <div className="telemetry-head">
            <span className="telemetry-head-label mono-label">
              <span className="status-dot status-dot-green" aria-hidden="true" />
              {tr(copy.hero.telemetryLabel, lang)}
            </span>
            <span className="telemetry-head-code" dir="ltr">
              RV—2026 / FEED 01
            </span>
          </div>
          <div className="telemetry-grid">
            {telemetry.map((item) => {
              const Icon = item.icon;
              return (
                <div className="telemetry-cell" key={item.index}>
                  <div className="telemetry-cell-top">
                    <span className="telemetry-index" dir="ltr">
                      {item.index}
                    </span>
                    <Icon size={15} strokeWidth={1.6} aria-hidden="true" />
                  </div>
                  <span className="telemetry-value">{formatNumber(item.value, lang)}</span>
                  <span className="telemetry-label">{item.label}</span>
                </div>
              );
            })}
          </div>
        </div>
      </div>
    </section>
  );
}
