// Derives the section pages from the same timeline data.
import { entries, extraProjects, workGroups, type Entry, type Job, type Project, type Section } from '../data/timeline';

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
    ['ai-ml', 'AI and ML'],
    ['systems', 'Systems'],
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

/** Work page sections, with entry ids filled in from the timeline. */
export const workSections = workGroups.map((g) => ({
  ...g,
  jobs: g.jobs.map((j): Job => {
    if (typeof j !== 'string') return j;
    const e = entries.find((x) => x.id === j);
    if (!e?.org) throw new Error(`workGroups: no work entry called "${j}"`);
    return { org: e.org, href: e.links?.[0]?.href, role: e.role, period: e.period, summary: e.summary, art: e.art };
  }),
}));
