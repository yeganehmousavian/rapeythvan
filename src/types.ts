export type Lang = 'fa' | 'en';
export type Density = 'grid' | 'table';

export interface Localized {
  fa: string;
  en: string;
}

export type NoteCollection =
  | 'literary'
  | 'philosophical'
  | 'inspirational'
  | 'historical'
  | 'programming';

export type Maturity = 'seed' | 'seedling' | 'evergreen';
export type PublishState = 'published' | 'draft';

export interface Tag {
  fa: string;
  en: string;
}

export interface Note {
  id: string;
  title: Localized;
  excerpt: Localized;
  claim: Localized;
  body: Localized;
  collection: NoteCollection;
  maturity: Maturity;
  tags: Tag[];
  createdAt: string;
  updatedAt: string;
  readMinutes: number;
  status: PublishState;
  links: string[];
}

export type PaperStatus = 'Published' | 'In review' | 'Drafting' | 'Outline';

export interface Paper {
  id: string;
  title: Localized;
  abstract: Localized;
  year: string;
  domain: Localized;
  status: PaperStatus;
  progress: number;
  venue: Localized;
  doi: string | null;
  pdf: string | null;
}

export type RecordStatus = 'Active' | 'Ongoing' | 'In progress' | 'Core track' | 'Focus track' | 'Planned';

export interface Achievement {
  id: string;
  title: Localized;
  organization: Localized;
  year: Localized;
  summary: Localized;
  status: RecordStatus;
}

export type SkillCategory = 'core' | 'systems' | 'research' | 'languages';
export type SkillLevel = 'Foundational' | 'Working' | 'Advanced' | 'Native';

export interface Skill {
  id: string;
  name: string;
  nameFa: string;
  category: SkillCategory;
  level: SkillLevel;
  levelFa: Localized;
  value: number;
  note: Localized;
}

export interface Coursework {
  id: string;
  code: string;
  title: Localized;
  track: Localized;
  year: Localized;
  status: RecordStatus;
  topics: string[];
}

export interface AcademicVaultData {
  meta: {
    cvHeadline: Localized;
    cvSummary: Localized;
    languages: Localized;
    degree: Localized;
  };
  papers: Paper[];
  achievements: Achievement[];
  skills: Skill[];
  coursework: Coursework[];
}

export type ProjectStatus = 'queued' | 'building' | 'shipped';

export interface Project {
  id: string;
  title: Localized;
  summary: Localized;
  stack: string[];
  repo: string | null;
  status: ProjectStatus;
  track: Localized;
  eta: Localized;
}

export type CritiqueKind = 'film' | 'software' | 'book';

export interface Critique {
  id: string;
  title: Localized;
  creator: string;
  year: string;
  kind: CritiqueKind;
  rating: number;
  status: PublishState;
  lenses: Tag[];
  verdict: Localized;
  analysis: Localized;
  takeaways: Localized[];
  noteIds: string[];
}

export interface SocialLink {
  id: 'email' | 'linkedin' | 'github' | 'telegram';
  label: string;
  handle: string;
  href: string;
  note: Localized;
}

export interface ProfileData {
  brand: string;
  name: Localized;
  nameLatin: string;
  role: Localized;
  bio: Localized;
  birth: Localized;
  focus: Localized[];
  socials: SocialLink[];
}

export interface PaletteItem {
  id: string;
  type: 'section' | 'note' | 'paper' | 'project' | 'critique' | 'skill';
  section: string;
  title: string;
  subtitle: string;
  keywords: string;
  noteId?: string;
  critiqueId?: string;
  tab?: string;
}
