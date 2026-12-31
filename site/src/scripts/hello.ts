// A note for anyone who opens the console. Runs once per visit, since pages
// swap without reloading. The caterpillar is the one from Caterpillar.astro.
// Name and link are written out: importing data/timeline.ts would ship all of it.

const caterpillar = String.raw`
                               \   /
   _   _   _   _   _   _   _   .---.
  (l) (o) (a) (d) (i) (n) (g) ( ò_ó )
  /\  /\  /\  /\  /\  /\  /\   '---'
`;

export function sayHello() {
  console.log(
    `%c${caterpillar}%c\nYou found the caterpillar. It only comes out when a page is slow.\n\n%cMade by Gopal Kataria, with Claude (Claude Code, by Anthropic) on the shovel.%c\nLike poking around? https://github.com/bropal404`,
    'color:#4b8a2a;font:700 13px/1.25 monospace',
    'font:14px/1.5 sans-serif',
    'background:#ffd95e;color:#161513;padding:4px 10px;border-radius:99px;font:700 13px/2 sans-serif',
    'font:13px/1.6 sans-serif',
  );
}
