import { useEffect, useRef, useState, type ComponentType } from 'react';
import { ArrowUpRight, Check, Copy, Mail, Send } from 'lucide-react';
import { profile } from '../data';
import { copy, tr } from '../i18n';
import type { Lang, Localized, SocialLink } from '../types';
import { copyToClipboard, padIndex } from '../lib/utils';
import { SectionIntro } from './ui';
import { GithubIcon, LinkedinIcon } from './BrandIcons';

type ChannelIcon = ComponentType<{
  size?: number;
  strokeWidth?: number;
  'aria-hidden'?: boolean | 'true' | 'false';
}>;

const channelIcons: Record<SocialLink['id'], ChannelIcon> = {
  email: Mail,
  linkedin: LinkedinIcon,
  github: GithubIcon,
  telegram: Send,
};

const contactTopics: Localized[] = [
  { fa: 'گفت‌وگوی پژوهشی', en: 'Research dialogue' },
  { fa: 'همکاری میان‌رشته‌ای', en: 'Interdisciplinary collaboration' },
  { fa: 'نقد دقیق یک اثر', en: 'Careful critique' },
  { fa: 'پیشنهاد پروژه', en: 'Project idea' },
];

export function ContactMatrix({ lang }: { lang: Lang }) {
  const [copiedEmail, setCopiedEmail] = useState(false);
  const timer = useRef<number | null>(null);

  useEffect(
    () => () => {
      if (timer.current) window.clearTimeout(timer.current);
    },
    [],
  );

  const handleCopyEmail = async () => {
    const email = profile.socials.find((social) => social.id === 'email')?.handle;
    if (!email) return;
    const ok = await copyToClipboard(email);
    if (!ok) return;
    setCopiedEmail(true);
    if (timer.current) window.clearTimeout(timer.current);
    timer.current = window.setTimeout(() => setCopiedEmail(false), 2200);
  };

  return (
    <section id="contact" className="section section-contact" aria-labelledby="contact-title">
      <div className="container">
        <SectionIntro
          id="contact-title"
          index="05"
          eyebrow={tr(copy.contact.eyebrow, lang)}
          title={tr(copy.contact.title, lang)}
          description={tr(copy.contact.channelsNote, lang)}
        />

        <div className="contact-grid">
          <div className="contact-statement">
            <span className="contact-kicker mono-label">
              <span className="status-dot" aria-hidden="true" />
              OPEN CHANNEL / FA—EN
            </span>
            <h3 className="contact-headline">{tr(copy.contact.headline, lang)}</h3>
            <p className="contact-description">{tr(copy.contact.description, lang)}</p>
            <div className="contact-topics">
              {contactTopics.map((topic) => (
                <span className="tag" key={topic.en}>
                  {topic[lang]}
                </span>
              ))}
            </div>
            <div className="contact-signal" aria-hidden="true">
              <span className="contact-signal-line" />
              <span className="contact-signal-code mono-label" dir="ltr">
                SIGNAL / 04 CHANNELS
              </span>
            </div>
          </div>

          <div className="contact-matrix" role="list" aria-label={tr(copy.contact.channels, lang)}>
            <div className="contact-matrix-head">
              <span className="mono-label">{tr(copy.contact.channels, lang)}</span>
              <span className="mono-label" dir="ltr">
                04 / ACTIVE
              </span>
            </div>

            {profile.socials.map((social, index) => {
              const Icon = channelIcons[social.id];
              const external = social.href.startsWith('http');
              const channelKind =
                social.id === 'email'
                  ? copy.contact.direct
                  : social.id === 'linkedin'
                    ? copy.contact.profile
                    : social.id === 'github'
                      ? copy.contact.code
                      : copy.contact.message;

              return (
                <div className="contact-row" role="listitem" key={social.id}>
                  <a
                    className="contact-link"
                    href={social.href}
                    {...(external ? { target: '_blank', rel: 'noopener noreferrer' } : {})}
                  >
                    <span className="contact-icon" aria-hidden="true">
                      <Icon size={19} strokeWidth={1.65} />
                    </span>
                    <span className="contact-main">
                      <span className="contact-label-row">
                        <span className="contact-label" dir="ltr">
                          {social.label}
                        </span>
                        <span className="mono-label contact-kind">{tr(channelKind, lang)}</span>
                      </span>
                      <span className="contact-handle" dir="ltr">
                        {social.handle}
                      </span>
                      <span className="contact-note">{social.note[lang]}</span>
                    </span>
                    <span className="contact-index mono-label" dir="ltr">
                      {padIndex(index + 1, 'en')}
                    </span>
                    <ArrowUpRight size={18} strokeWidth={1.8} className="contact-arrow" aria-hidden="true" />
                  </a>
                  {social.id === 'email' ? (
                    <button
                      type="button"
                      className="contact-copy"
                      onClick={handleCopyEmail}
                      aria-label={tr(copiedEmail ? copy.contact.copiedEmail : copy.contact.copyEmail, lang)}
                      title={tr(copiedEmail ? copy.contact.copiedEmail : copy.contact.copyEmail, lang)}
                    >
                      {copiedEmail ? (
                        <Check size={17} strokeWidth={2} aria-hidden="true" />
                      ) : (
                        <Copy size={17} strokeWidth={1.7} aria-hidden="true" />
                      )}
                    </button>
                  ) : null}
                </div>
              );
            })}
          </div>
        </div>
      </div>
    </section>
  );
}
