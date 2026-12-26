import { noteCollections } from '../data';
import { copy } from '../i18n';
import type { Lang, Note, NoteCollection } from '../types';
import { formatNumber } from './utils';

export interface DraftSection {
  id: string;
  heading: string;
  body: string;
  noteIds: string[];
}

export interface SynthesisDraft {
  title: string;
  abstract: string;
  sections: DraftSection[];
  markdown: string;
  wordCount: number;
}

const order = [...noteCollections];

function uniqueCollections(notes: Note[]): NoteCollection[] {
  return order.filter((collection) => notes.some((note) => note.collection === collection));
}

function claims(notes: Note[], lang: Lang): string[] {
  return notes.map((note) => note.claim[lang].trim().replace(/[.۔]+$/u, ''));
}

export function defaultDraftTitle(notes: Note[], lang: Lang): string {
  const collections = uniqueCollections(notes);
  const names = collections.map((item) => copy.garden.collections[item][lang]);
  if (lang === 'fa') {
    return collections.length === 1
      ? `از یادداشت تا استدلال: سنتز در ${names[0]}`
      : `از یادداشت تا استدلال: پیوند ${names.slice(0, 3).join('، ')}`;
  }
  return collections.length === 1
    ? `From Notes to Argument: A Synthesis in ${names[0]}`
    : `From Notes to Argument: Linking ${names.slice(0, 3).join(', ')}`;
}

export function buildSynthesis(notes: Note[], lang: Lang, rawTitle: string): SynthesisDraft {
  const isFa = lang === 'fa';
  const title = rawTitle.trim() || defaultDraftTitle(notes, lang);
  const collections = uniqueCollections(notes);
  const locale = isFa ? 'fa-IR' : 'en-US';
  const n = formatNumber(notes.length, locale === 'fa-IR' ? 'fa' : 'en');
  const m = formatNumber(collections.length, locale === 'fa-IR' ? 'fa' : 'en');
  const collectionNames = collections
    .map((item) => copy.garden.collections[item][lang])
    .join(isFa ? '، ' : ', ');
  const clauses = claims(notes, lang);

  const first = notes[0];
  const last = notes[notes.length - 1];

  const abstract = isFa
    ? `این پیش‌نویس از ${n} یادداشت از ${m} مجموعه (${collectionNames}) ساخته شده است. پرسش راهنمای آن این است که چگونه می‌توان میان این حوزه‌ها پلی از جنس مفهوم ساخت. ایده‌های لنگرگاه آن چنین‌اند: «${clauses.join('»؛ «')}». خروجی، طرحی اولیه برای مقاله‌ای است که پیوندهای میان یادداشت‌ها را به یک استدلال پیوسته تبدیل می‌کند.`
    : `This draft is built from ${n} notes across ${m} collections (${collectionNames}). Its guiding question is how to build a bridge of concepts between these domains. Its anchor ideas are: “${clauses.join('”; “')}.” The result is an initial outline for a paper that turns links between notes into a continuous argument.`;

  const contextSection: DraftSection = {
    id: 'context',
    heading: isFa ? '۱. زمینه و پرسش راهنما' : '1. Context and guiding question',
    body: isFa
      ? `مقاله را با موقعیت‌دادن مسئله در ${collectionNames} آغاز کنید. از یادداشت «${first.title[lang]}» شروع کنید و ادعای آن را به‌عنوان نقطهٔ ورود بسط دهید: ${first.claim[lang]} پرسش راهنما را در پایان مقدمه صریح بنویسید تا معیار سنجش استدلال مشخص شود.`
      : `Open by locating the problem across ${collectionNames}. Start from the note “${first.title[lang]}” and expand its claim as your entry point: ${first.claim[lang]} State the guiding question explicitly at the end of the introduction so the argument has a clear test.`,
    noteIds: [first.id],
  };

  const frameworkLines = collections.map((collection) => {
    const group = notes.filter((note) => note.collection === collection);
    const label = copy.garden.collections[collection][lang];
    if (isFa) {
      const items = group
        .map((note) => `«${note.title.fa}» چنین استدلال می‌کند: ${note.claim.fa}`)
        .join(' ');
      return `در حوزهٔ ${label}، ${items}`;
    }
    const items = group
      .map((note) => `“${note.title.en}” makes the claim that ${note.claim.en}`)
      .join(' ');
    return `In ${label.toLowerCase()}: ${items}`;
  });

  const frameworkSection: DraftSection = {
    id: 'framework',
    heading: isFa ? '۲. چارچوب مفهومی' : '2. Conceptual framework',
    body: frameworkLines.join('\n\n'),
    noteIds: notes.map((note) => note.id),
  };

  const pairs: [Note, Note][] = [];
  for (let i = 0; i < notes.length; i += 1) {
    for (let j = i + 1; j < notes.length; j += 1) {
      if (notes[i].collection !== notes[j].collection && pairs.length < 2) {
        pairs.push([notes[i], notes[j]]);
      }
    }
  }
  const explicitLinks = pairs.filter(
    ([a, b]) => a.links.includes(b.id) || b.links.includes(a.id),
  ).length;

  let synthesisBody: string;
  if (pairs.length === 0) {
    synthesisBody = isFa
      ? notes.length === 1
        ? `با یک یادداشت نمی‌توان گفت‌وگوی میان‌رشته‌ای ساخت. دو یادداشت از مجموعه‌های دیگر به این هم‌گذاری اضافه کنید تا تنش میان دو ادعا شکل بگیرد. فعلاً ادعای «${first.title.fa}» را با یک مثال مخالف یا یک مورد نقض بسنجید.`
        : `همهٔ یادداشت‌ها از یک مجموعه‌اند. گفت‌وگو را حول محور مشترک آن‌ها بسازید و در بخش بعدی، یک پرسش از مجموعه‌ای دیگر را به‌عنوان آزمون بیرونی وارد کنید.`
      : notes.length === 1
        ? `A single note cannot stage an interdisciplinary dialogue. Add a note from another collection so that two claims can pull against each other. For now, test the claim of “${first.title.en}” against a counterexample.`
        : `All selected notes come from one collection. Build the dialogue around their shared axis, then bring in a question from another collection as an external test in the next section.`;
  } else if (isFa) {
    synthesisBody = `${pairs
      .map(
        ([a, b]) =>
          `پیوند میان «${a.title.fa}» (${copy.garden.collections[a.collection].fa}) و «${b.title.fa}» (${copy.garden.collections[b.collection].fa}) را به محور اصلی مقاله تبدیل کنید.`,
      )
      .join(' ')} این دو ادعا را کنار هم بگذارید و نشان دهید هر کدام کدام بخش از دیگری را کامل می‌کند یا به چالش می‌کشد. ${
      explicitLinks > 0
        ? `${formatNumber(explicitLinks, 'fa')} پیوند مستقیم میان یادداشت‌های انتخابی وجود دارد؛ همان پیوندها را به‌عنوان ستون‌های استدلال بازکنید.`
        : 'هنوز پیوند مستقیمی میان این جفت‌ها ثبت نشده؛ پس رابطه‌شان را خودتان صریح بنویسید: تکمیل، نقد یا تنش.'
    }`;
  } else {
    synthesisBody = `${pairs
      .map(
        ([a, b]) =>
          `Make the link between “${a.title.en}” (${copy.garden.collections[a.collection].en}) and “${b.title.en}” (${copy.garden.collections[b.collection].en}) the spine of the paper.`,
      )
      .join(' ')} Place the two claims side by side and show which part of each the other completes or challenges. ${
      explicitLinks > 0
        ? `${explicitLinks} direct link${explicitLinks === 1 ? '' : 's'} already exist among the selected notes; expand those links into the argument's main pillars.`
        : 'No direct link is recorded between these pairs yet, so state the relation yourself: completion, critique, or tension.'
    }`;
  }

  const synthesisSection: DraftSection = {
    id: 'synthesis',
    heading: isFa ? '۳. گفت‌وگو میان یادداشت‌ها' : '3. Dialogue between notes',
    body: synthesisBody,
    noteIds: pairs.flatMap(([a, b]) => [a.id, b.id]),
  };

  const evidenceSection: DraftSection = {
    id: 'evidence',
    heading: isFa ? '۴. شواهد و نمونه‌ها' : '4. Evidence and examples',
    body: isFa
      ? `برای هر ادعا دست‌کم یک نمونهٔ مشخص بیاورید. یادداشت‌های «${notes
          .map((note) => note.title.fa)
          .join('»، «')}» می‌توانند ستون‌های شواهد باشند. معیار را از قبل بنویسید: چه مشاهده‌ای ادعا را تأیید می‌کند و چه مشاهده‌ای آن را تضعیف؟`
      : `Bring at least one concrete example for each claim. The notes “${notes
          .map((note) => note.title.en)
          .join('”, “')}” can serve as evidence pillars. State the test in advance: which observation would support the claim, and which would weaken it?`,
    noteIds: notes.map((note) => note.id),
  };

  const conclusionSection: DraftSection = {
    id: 'conclusion',
    heading: isFa ? '۵. نتیجه و پرسش‌های باز' : '5. Conclusion and open questions',
    body: isFa
      ? `با بازگشت صریح به پرسش راهنما جمع‌بندی کنید و بگویید کدام بخش از آن هنوز پاسخ نگرفته است. از یادداشت «${last.title.fa}» یک پرسش باز بردارید: ${last.claim.fa} سپس یک گام پژوهشی بعدی پیشنهاد دهید تا مقاله به گفت‌وگو ادامه دهد.`
      : `Close by returning explicitly to the guiding question and saying which part remains unanswered. Take one open question from “${last.title.en}”: ${last.claim.en} Then propose a next research step so the paper keeps the conversation going.`,
    noteIds: [last.id],
  };

  const sections = [contextSection, frameworkSection, synthesisSection, evidenceSection, conclusionSection];

  const markdown = [
    `# ${title}`,
    '',
    `## ${copy.synthesis.abstract[lang]}`,
    '',
    abstract,
    '',
    `## ${copy.synthesis.outline[lang]}`,
    '',
    ...sections.flatMap((section) => [`### ${section.heading}`, '', section.body, '']),
    `## ${copy.synthesis.sources[lang]}`,
    '',
    ...notes.map(
      (note) =>
        `- **${note.title[lang]}** — ${copy.garden.collections[note.collection][lang]} / ${
          copy.garden.maturity[note.maturity][lang]
        }: ${note.claim[lang]}`,
    ),
    '',
  ].join('\n');

  const wordCount = markdown
    .replace(/[#>*_`-]/g, ' ')
    .split(/\s+/)
    .filter(Boolean).length;

  return { title, abstract, sections, markdown, wordCount };
}
