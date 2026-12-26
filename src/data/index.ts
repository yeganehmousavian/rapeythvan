import type {
  AcademicVaultData,
  Critique,
  Note,
  ProfileData,
  Project,
} from '../types';
import profileJson from './profile.json';
import academicJson from './academic.json';
import projectsJson from './projects.json';
import literaryJson from './notes/literary.json';
import philosophicalJson from './notes/philosophical.json';
import inspirationalJson from './notes/inspirational.json';
import historicalJson from './notes/historical.json';
import programmingJson from './notes/programming.json';
import filmCritiquesJson from './critiques/film.json';
import toolCritiquesJson from './critiques/tools.json';

export const profile = profileJson as unknown as ProfileData;
export const academic = academicJson as unknown as AcademicVaultData;
export const projects = projectsJson as unknown as Project[];

const allNotes: Note[] = [
  ...literaryJson,
  ...philosophicalJson,
  ...inspirationalJson,
  ...historicalJson,
  ...programmingJson,
] as unknown as Note[];

/** Public data only exposes published entries. Drafts never reach the UI. */
export const notes: Note[] = allNotes.filter((note) => note.status === 'published');

const allCritiques = [...filmCritiquesJson, ...toolCritiquesJson] as unknown as Critique[];
export const critiques: Critique[] = allCritiques.filter(
  (critique) => critique.status === 'published',
);

export const noteCollections = [
  'literary',
  'philosophical',
  'inspirational',
  'historical',
  'programming',
] as const;

export { allNotes };
