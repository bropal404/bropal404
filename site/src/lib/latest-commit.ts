// The newest commit of mine to any project but this one, for the console on the
// About page. Read from GitHub's public API while building (pages.yml rebuilds
// daily); if GitHub doesn't answer, the snapshot below is used instead.
const USER = 'bropal404';
const SKIP = [USER, `${USER}.github.io`]; // this repo and the published site

export interface Commit {
  repo: string;
  branch: string;
  sha: string;
  message: string;
  files: number;
  added: number;
  removed: number;
  href: string;
}

const snapshot: Commit = {
  repo: 'anki-cards',
  branch: 'main',
  sha: '3e956bf',
  message: 'Minimal sky blue theme: outlines only, no rounded corners...',
  files: 6,
  added: 238,
  removed: 279,
  href: 'https://github.com/bropal404/anki-cards/commit/3e956bf6fe2a0b54eb2435cee8b45ccb5f7c0ca75505ff3bd111f9543016c392',
};

async function get(path: string) {
  const token = process.env.GITHUB_TOKEN;
  const res = await fetch(`https://api.github.com/${path}`, {
    headers: { accept: 'application/vnd.github+json', ...(token && { authorization: `Bearer ${token}` }) },
    signal: AbortSignal.timeout(6000),
  });
  if (!res.ok) throw new Error(`${path}: ${res.status}`);
  return res.json();
}

async function read(): Promise<Commit> {
  try {
    const repos: any[] = await get(`users/${USER}/repos?sort=pushed&per_page=20&type=owner`);
    const recent = repos.filter((r) => !r.fork && !r.private && !SKIP.includes(r.name)).slice(0, 6);
    // a repo can be pushed to without a new commit of mine, so compare the commits
    const found = await Promise.all(
      recent.map(async (r) => {
        // an empty repo answers 409: treat it as having no commits
        const list: any[] = await get(`repos/${USER}/${r.name}/commits?author=${USER}&per_page=10`).catch(() => []);
        return { r, last: list.find((c) => c.parents.length < 2) }; // not a merge
      }),
    );
    const [newest] = found
      .filter((x) => x.last)
      .sort((x, y) => Date.parse(y.last.commit.author.date) - Date.parse(x.last.commit.author.date));
    if (newest) {
      const c = await get(`repos/${USER}/${newest.r.name}/commits/${newest.last.sha}`);
      const line = c.commit.message.split('\n')[0].trim();
      return {
        repo: newest.r.name,
        branch: newest.r.default_branch,
        sha: c.sha.slice(0, 7),
        message: line.length > 60 ? `${line.slice(0, 57).trimEnd()}...` : line,
        files: c.files?.length ?? 0,
        added: c.stats.additions,
        removed: c.stats.deletions,
        href: c.html_url,
      };
    }
  } catch (e) {
    console.warn(`latest commit: using the snapshot (${(e as Error).message})`);
  }
  return snapshot;
}

let cached: Promise<Commit> | undefined;
export const latestCommit = () => (cached ??= read());
