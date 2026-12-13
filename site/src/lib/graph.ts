// Build-time git-graph layout, newest first (like `git log --graph`).
//
// The page is a list of rows (year tags and entries). Row heights depend on
// text wrapping, which we can't know at build time, so each row carries its
// own slice of the graph: straight lane lines that stretch to the row's
// height, plus fixed-height fork/merge curves above the node. Stacked, the
// slices form one continuous graph with no runtime measuring.
import { createHash } from 'node:crypto';
import { entries as allEntries, lanes, type Entry, type Lane } from '../data/timeline';

export const laneOrder = Object.keys(lanes) as Lane[];
/** Gutter column of a lane (lanes that never overlap may share one). */
export const laneIndex = (lane: Lane) => lanes[lane].col;

/** Node centre, in px from the row top. */
export const NODE_Y = { plain: 9, tag: 22 } as const;
/** Height of the fork/merge curve box, which starts right under the node. */
export const CURVE_H = 36;
/** Years up to this are folded into the "Earlier" <details>. */
export const FOLD_YEAR = 2024;

type When = 'open' | 'closed'; // only drawn while the <details> is open / closed

export type Segment =
  | { type: 'line'; lane: Lane; from: 'top' | 'node' | 'curveEnd'; to: 'node' | 'curve' | 'bottom'; when?: When }
  | { type: 'split'; lane: Lane; when?: When } // main → lane, curve under the node
  | { type: 'join'; lane: Lane; when?: When }; // lane → main, curve under the node

export interface Rail {
  nodeY: number;
  curveTop: number; // where the curve box starts, px from the row top
  segments: Segment[];
}

export type Row =
  | { type: 'year'; year: number; rail: Rail }
  | { type: 'fold'; label: string; rail: Rail }
  | { type: 'entry'; entry: Entry; hash: string; kind: string; year: number; rail: Rail };

/** Fake but stable short hash: first 7 hex chars of SHA-1(id). */
export const shortHash = (id: string) => createHash('sha1').update(id).digest('hex').slice(0, 7);

/** Commit type from the message: "feat(osdg): ..." → "feat". */
const commitType = (msg: string) => msg.split(/[:(]/)[0].trim();

export function layout(entries: Entry[] = allEntries): Row[] {
  // Effective year: entries without one belong to the year before them.
  let y = 0;
  const items = entries
    .map((entry) => {
      if (entry.year !== undefined) y = entry.year;
      return { entry, year: y };
    })
    .reverse(); // newest first

  const lanesUsed = laneOrder.filter((l) => l !== 'main' && items.some((r) => r.entry.lane === l));
  // A branch opens (in this order) at the merge that pulls it in: its own
  // `mergeFrom` merge, otherwise HEAD. It closes at its oldest commit, where
  // it forks off main.
  const headIdx = items.findIndex((r) => r.entry.kind === 'head');
  const opensAt = new Map<number, Lane[]>();
  const closesAt = new Map<Lane, number>();
  for (const lane of lanesUsed) {
    const first = items.findIndex((r) => r.entry.lane === lane);
    const last = items.map((r) => r.entry.lane).lastIndexOf(lane);
    closesAt.set(lane, last);
    const merge = items.findIndex((r) => r.entry.mergeFrom === lane);
    const opener = merge !== -1 ? merge : headIdx;
    if (opener !== -1 && opener < first) opensAt.set(opener, [...(opensAt.get(opener) ?? []), lane]);
  }

  const open = new Set<Lane>(['main']); // lanes with a line coming in from above
  const rows: Row[] = [];
  let year: number | undefined;
  let folded = false;

  const passing = (skip: Lane[] = []): Segment[] =>
    laneOrder
      .filter((l) => open.has(l) && !skip.includes(l))
      .map((lane) => ({ type: 'line', lane, from: 'top', to: 'bottom' }));

  items.forEach(({ entry, year: ey }, i) => {
    const first = rows.length === 0;

    if (ey !== year) {
      year = ey;
      if (!folded && ey <= FOLD_YEAR) {
        folded = true;
        const others = laneOrder.filter((l) => l !== 'main' && open.has(l));
        const segments: Segment[] = [{ type: 'line', lane: 'main', from: 'top', to: 'bottom' }];
        for (const lane of others) {
          segments.push({ type: 'line', lane, from: 'top', to: 'bottom', when: 'open' });
          segments.push({ type: 'line', lane, from: 'top', to: 'curve', when: 'closed' });
          segments.push({ type: 'join', lane, when: 'closed' });
        }
        const min = Math.min(...entries.map((e) => e.year ?? Infinity));
        rows.push({ type: 'fold', label: `Earlier: ${min}-${FOLD_YEAR}`, rail: { nodeY: NODE_Y.tag, curveTop: 44, segments } });
      }
      const segments = passing(['main']);
      segments.unshift({ type: 'line', lane: 'main', from: first ? 'node' : 'top', to: 'bottom' });
      rows.push({ type: 'year', year: ey, rail: { nodeY: NODE_Y.tag, curveTop: NODE_Y.tag, segments } });
    }

    const { lane } = entry;
    const segments: Segment[] = passing([lane]);
    const closing = lane !== 'main' && closesAt.get(lane) === i;

    if (lane === 'main') {
      segments.push({ type: 'line', lane, from: 'top', to: 'bottom' });
    } else {
      if (open.has(lane)) segments.push({ type: 'line', lane, from: 'top', to: 'node' });
      if (closing) segments.push({ type: 'join', lane });
      else {
        segments.push({ type: 'line', lane, from: 'node', to: 'bottom' });
        open.add(lane);
      }
    }
    for (const lane of opensAt.get(i) ?? []) {
      segments.push({ type: 'split', lane });
      segments.push({ type: 'line', lane, from: 'curveEnd', to: 'bottom' });
      open.add(lane);
    }
    if (closing) open.delete(lane);

    rows.push({
      type: 'entry',
      entry,
      hash: shortHash(entry.id),
      kind: commitType(entry.commitMsg),
      year: ey,
      rail: { nodeY: NODE_Y.plain, curveTop: NODE_Y.plain, segments },
    });
  });

  return rows;
}
