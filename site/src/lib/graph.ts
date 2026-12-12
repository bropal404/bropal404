// Build-time git-graph layout.
//
// The page is a list of rows (year tags and entries). Row heights depend on
// text wrapping, which we can't know at build time, so each row carries its
// own slice of the graph: straight lane lines that stretch to the row's
// height, plus fixed-height fork/merge curves above the node. Stacked, the
// slices form one continuous graph with no runtime measuring.
import { createHash } from 'node:crypto';
import { entries as allEntries, lanes, type Entry, type Lane } from '../data/timeline';

export const laneOrder = Object.keys(lanes) as Lane[];
export const laneIndex = (lane: Lane) => laneOrder.indexOf(lane);

/** Node centre, in px from the row top. Fork/merge rows get room for the curve. */
export const NODE_Y = { plain: 14, curve: 46, tag: 22 } as const;

export type Segment =
  | { type: 'line'; lane: Lane; from: 'top' | 'node'; to: 'node' | 'bottom' }
  | { type: 'fork'; lane: Lane } // main (top) → lane (node)
  | { type: 'merge'; lane: Lane }; // lane (top) → main (node)

export interface Rail {
  nodeY: number;
  segments: Segment[];
}

export type Row =
  | { type: 'year'; year: number; rail: Rail }
  | { type: 'entry'; entry: Entry; hash: string; rail: Rail };

/** Fake but stable short hash: first 7 hex chars of SHA-1(id). */
export const shortHash = (id: string) => createHash('sha1').update(id).digest('hex').slice(0, 7);

/** Last entry index that touches each lane, so we know when a branch ends. */
function lastUse(entries: Entry[]): Map<Lane, number> {
  const last = new Map<Lane, number>();
  entries.forEach((e, i) => {
    last.set(e.lane, i);
    if (e.mergeFrom) last.set(e.mergeFrom, i);
  });

  // Branches that never merge explicitly stay open until HEAD and merge there.
  const head = entries.findIndex((e) => e.kind === 'head');
  if (head !== -1) {
    for (const [lane, i] of last) {
      const merged = entries.some((e, j) => j >= i && e.mergeFrom === lane);
      if (lane !== 'main' && !merged && i < head) last.set(lane, head);
    }
  }
  return last;
}

export function layout(entries: Entry[] = allEntries): Row[] {
  const last = lastUse(entries);
  const open = new Set<Lane>(); // lanes with a line coming in from above
  const rows: Row[] = [];
  let year: number | undefined;

  /** Lines for every open lane except the ones a node handles itself. */
  const passing = (skip: Lane[]): Segment[] =>
    laneOrder
      .filter((l) => open.has(l) && !skip.includes(l))
      .map((lane) => ({ type: 'line', lane, from: 'top', to: 'bottom' }));

  entries.forEach((entry, i) => {
    if (entry.year !== undefined && entry.year !== year) {
      year = entry.year;
      const segments = passing(['main']);
      segments.unshift({ type: 'line', lane: 'main', from: open.has('main') ? 'top' : 'node', to: 'bottom' });
      open.add('main');
      rows.push({ type: 'year', year, rail: { nodeY: NODE_Y.tag, segments } });
    }

    const { lane, mergeFrom } = entry;
    const forks = lane !== 'main' && !open.has(lane);
    // HEAD pulls in every branch still open; other merges name their branch.
    const merges: Lane[] =
      entry.kind === 'head'
        ? laneOrder.filter((l) => l !== 'main' && open.has(l))
        : mergeFrom && open.has(mergeFrom)
          ? [mergeFrom]
          : [];
    const segments: Segment[] = passing([lane, ...merges]);

    // The node's own lane: fork in, or continue from above.
    if (forks) segments.push({ type: 'fork', lane });
    else if (open.has(lane)) segments.push({ type: 'line', lane, from: 'top', to: 'node' });

    // Merges pull a branch into this (main) node and close it.
    for (const m of merges) {
      segments.push({ type: 'merge', lane: m });
      open.delete(m);
    }

    // Keep the lane going if anything below still uses it.
    const continues = entry.kind !== 'head' && (lane === 'main' || (last.get(lane) ?? -1) > i);
    if (continues) {
      segments.push({ type: 'line', lane, from: 'node', to: 'bottom' });
      open.add(lane);
    } else {
      open.delete(lane);
    }

    const curved = forks || merges.length > 0;
    rows.push({
      type: 'entry',
      entry,
      hash: shortHash(entry.id),
      rail: { nodeY: curved ? NODE_Y.curve : NODE_Y.plain, segments },
    });
  });

  return rows;
}
