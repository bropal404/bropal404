// Derives the Classic view's sections from the same timeline data.
import { entries, extraProjects, type Entry, type Project, type Section } from '../data/timeline';

export interface Listed extends Project {
  id: string;
  rank: number;
}

/** Every project in the data, expanded from multi-project entries. */
function projects(): Listed[] {
  return entries.flatMap((e, i): Listed[] => {
    const rank = e.rank ?? 100 + i; // unranked keep timeline order
    if (e.projects) return e.projects.map((p, j) => ({ ...p, id: `${e.id}-${j}`, rank: rank + j / 10 }));
    if (!e.section || !e.summary) return [];
    return [
      {
        id: e.id,
        name: e.title ?? e.id,
        href: e.links?.[0]?.href,
        lang: e.lang,
        summary: e.summary,
        section: e.section,
        team: e.team,
        art: e.art,
        rank,
      },
    ];
  }).concat(extraProjects.map((p, i) => ({ ...p, id: `extra-${i}`, rank: 200 + i })));
}

export const projectGroups: { section: Section; label: string; items: Listed[] }[] = (
  [
    ['ai-ml', 'projects/ai-ml'],
    ['systems', 'projects/systems'],
  ] as const
).map(([section, label]) => ({
  section,
  label,
  items: projects()
    .filter((p) => p.section === section)
    .sort((a, b) => a.rank - b.rank),
}));

/** The highlighted paper(s). */
export const papers = entries.filter((e): e is Entry & { paper: NonNullable<Entry['paper']> } => !!e.paper);

/** Other work on the research branch, newest first. */
export const researchWork = entries.filter((e) => e.lane === 'research').reverse();

/** Work-lane entries, in a hand-picked order (anything not listed goes last, newest first). */
const experienceOrder = ['ixigo-tts', 'osdg', 'ecell', 'felicity-gateway', 'dfl'];
const rank = (e: Entry) => {
  const i = experienceOrder.indexOf(e.id);
  return i === -1 ? experienceOrder.length : i;
};
export const experience = entries
  .filter((e) => e.lane === 'work' && e.org)
  .reverse()
  .sort((a, b) => rank(a) - rank(b));
