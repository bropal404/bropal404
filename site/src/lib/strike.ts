/** Split copy on ~~double tildes~~ so the marked parts can be rendered as <s>. */
export function strikeParts(s: string): { t: string; s: boolean }[] {
  return s
    .split('~~')
    .map((t, i) => ({ t, s: i % 2 === 1 }))
    .filter((p) => p.t);
}
