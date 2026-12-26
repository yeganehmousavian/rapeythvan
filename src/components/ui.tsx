import type { ReactNode } from 'react';
import { CircleDot, Sprout, Star, StarHalf, TreePine } from 'lucide-react';
import { copy, tr } from '../i18n';
import type { Lang, Maturity } from '../types';
import { formatNumber } from '../lib/utils';

const maturityIcons = {
  seed: CircleDot,
  seedling: Sprout,
  evergreen: TreePine,
} as const;

export function MaturityPill({
  maturity,
  lang,
  withLabel = true,
}: {
  maturity: Maturity;
  lang: Lang;
  withLabel?: boolean;
}) {
  const Icon = maturityIcons[maturity];
  return (
    <span className={`maturity-pill maturity-${maturity}`}>
      <Icon size={12} strokeWidth={1.8} aria-hidden="true" />
      {withLabel ? <span>{tr(copy.garden.maturity[maturity], lang)}</span> : null}
      {!withLabel ? (
        <span className="sr-only">{tr(copy.garden.maturity[maturity], lang)}</span>
      ) : null}
    </span>
  );
}

export function Rating({ value, lang, compact = false }: { value: number; lang: Lang; compact?: boolean }) {
  const full = Math.floor(value);
  const half = value - full >= 0.25;
  return (
    <span
      className={`rating${compact ? ' rating-compact' : ''}`}
      aria-label={`${tr(copy.critiques.rating, lang)}: ${formatNumber(value, lang)} / ${formatNumber(5, lang)}`}
    >
      <span className="rating-value" dir="ltr">
        {formatNumber(value, lang)}
      </span>
      <span className="rating-stars" aria-hidden="true">
        {[0, 1, 2, 3, 4].map((index) => {
          if (index < full) {
            return <Star key={index} size={13} strokeWidth={1.5} fill="currentColor" className="star-full" />;
          }
          if (index === full && half) {
            return <StarHalf key={index} size={13} strokeWidth={1.5} fill="currentColor" className="star-full" />;
          }
          return <Star key={index} size={13} strokeWidth={1.5} className="star-empty" />;
        })}
      </span>
      <span className="rating-max" dir="ltr">
        / {formatNumber(5, lang)}
      </span>
    </span>
  );
}

export function SectionIntro({
  id,
  index,
  eyebrow,
  title,
  description,
  children,
}: {
  id: string;
  index: string;
  eyebrow: string;
  title: string;
  description: string;
  children?: ReactNode;
}) {
  return (
    <header className="section-intro">
      <div className="section-intro-main">
        <div className="section-eyebrow mono-label">
          <span className="eyebrow-index" dir="ltr">
            {index}
          </span>
          <span className="eyebrow-rule" aria-hidden="true" />
          <span>{eyebrow}</span>
        </div>
        <h2 id={id} className="section-title">
          {title}
        </h2>
        <p className="section-desc">{description}</p>
      </div>
      {children ? <div className="section-aside">{children}</div> : null}
    </header>
  );
}

export function CornerMarks() {
  return (
    <span className="corner-marks" aria-hidden="true">
      <i />
      <i />
      <i />
      <i />
    </span>
  );
}
