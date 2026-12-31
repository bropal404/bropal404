// All site copy lives here. Edit years, text and links in this one file;
// the folders on the home page, the section pages and the timeline graph all
// derive from it.

export type Lane = 'main' | 'research' | 'work' | 'projects' | 'school';
export type Kind = 'commit' | 'merge' | 'note' | 'head';
export type Section = 'research' | 'ai-ml' | 'systems' | 'early' | 'experience';
/** Illustrations drawn in src/components/Art.astro. */
export type ArtKey =
  | 'changepoint'
  | 'bouncy' | 'covid' | 'bf' | 'gateway' | 'landrop' | 'forgetting'
  | 'tts' | 'green' | 'lm' | 'codec' | 'rag' | 'osdg' | 'dfl'
  | 'ecell' | 'shell' | 'swarm';

export interface Link {
  label: string; // repo path or host, used as accessible context
  href: string;
  kind?: 'Code' | 'Demo' | 'Paper' | 'Website'; // visible label on the timeline
}

/** A project as listed on the Projects page. */
export interface Project {
  name: string;
  href?: string;
  lang?: string;
  summary: string; // one plain, factual line (from the repo README)
  section: Section;
  team?: boolean;
  art?: ArtKey;
}

export interface Entry {
  id: string; // stable slug, also seeds the fake commit hash
  year?: number; // shows a year tag on main when it changes
  lane: Lane;
  kind: Kind;
  mergeFrom?: Lane; // for merges
  text: string;
  links?: Link[];
  art?: ArtKey; // SVG illustration shown under the entry
  commitMsg: string; // e.g. "feat: train a language model from scratch"
  section?: Section; // which section page lists it

  // Optional extras
  heading?: string; // short title shown on the timeline
  title?: string; // project name, used on the section pages
  lang?: string; // main language, used on the section pages
  summary?: string; // one-liner for the section pages
  rank?: number; // order inside a group (lower first)
  org?: string; // Experience heading, for `work` entries
  role?: string; // e.g. 'AI Research Intern', shown with the org
  period?: string; // e.g. 'May – Jul 2026', shown in Experience
  team?: boolean; // labelled "Team project" in both views
  featured?: boolean; // highlight: internships and positions of responsibility
  projects?: Project[]; // when one entry covers several projects
  paper?: { authors: string[] }; // marks the highlighted paper merge
}

/** Lanes with their ink (lines, text), folder fill (panels) and gutter column (left to right). `school`
 *  (2019–2023) ends before `projects` starts (2024), so they share a column. */
export const lanes: Record<Lane, { color: string; fill: string; label: string; col: number }> = {
  main: { color: 'var(--main)', fill: 'var(--time)', label: 'main', col: 0 },
  research: { color: 'var(--research-ink)', fill: 'var(--research)', label: 'research', col: 1 },
  work: { color: 'var(--work-ink)', fill: 'var(--work)', label: 'work', col: 2 },
  projects: { color: 'var(--proj-ink)', fill: 'var(--proj)', label: 'projects', col: 3 },
  school: { color: 'var(--school)', fill: 'var(--time)', label: 'school', col: 3 },
};
/** Number of gutter columns. */
export const laneCols = 4;

export const site = {
  name: 'Gopal Kataria',
  description:
    'Gopal Kataria researches change-point detection at IIIT Hyderabad and builds speech and language models.',
  // Copy marks: [text](https://…) becomes a link, ==text== a highlighter stroke.
  intro:
    "Hi! I'm Gopal, an undergrad researcher at [SPCRC](https://spcrc.iiit.ac.in/), [IIIT Hyderabad](https://www.iiit.ac.in/). I work on [change-point detection](https://arxiv.org/abs/2610.14208). Previously, I was an AI research intern at [ixigo](https://www.ixigo.com/).",
  status: 'open to remote, part-time work', // handwritten on the home page
  about: [
    "At [SPCRC](https://spcrc.iiit.ac.in/), I study how to detect changes in communication signals when the underlying distributions are unknown. That led to a [research paper](https://arxiv.org/abs/2610.14208), and I'm now exploring a setup where we assume nothing about the system.",
    'At [ixigo](https://www.ixigo.com/), I fine-tuned a Hindi/Hinglish speech model that begins speaking in around 140 ms. Made sure it spoke fluent Hindi, fluent flight numbers, and city names like "Thiruvananthapuram", without any added latency.',
    'Outside research, I spend a lot of time with Linux and open source, and occasionally far too long configuring something that probably worked perfectly well already.',
    "I'm open to remote, part-time work (around 20 hours a week) until April 2027.",
  ],
  closing:
    'Got something worth building? Open a branch.',
  // Contact links. Values still wrapped in {{ }} are treated as unset and not rendered.
  contact: {
    cv: 'Gopal_Kataria_CV.pdf', // in public/; keep it free of private details
    github: 'https://github.com/bropal404',
    linkedin: 'https://www.linkedin.com/in/gopalkataria',
    scholar: 'https://scholar.google.com/citations?user=_9Fs8YAAAAAJ',
    email: 'gopal.kataria@research.iiit.ac.in',
  },
};

/** Bits and pieces at the bottom of the About page (components/Desk.astro). */
export const desk = {
  title: 'Stuff on my desk',
  certificate: {
    title: 'Certificate of internship',
    before: 'This certifies that',
    after: 'taught a voice agent at [ixigo](https://www.ixigo.com/) to speak Hindi.',
    seal: 'survived',
    note: 'drawn by me, not the official one',
    job: 'ixigo-tts', // role and dates come from this entry below
  },
  pending: {
    title: 'Pending research',
    items: [
      { text: 'Notice when a transmitter switches modulation', done: true },
      { text: 'Do it again, assuming nothing about the system' },
      { text: 'Graduate', note: 'hopefully in 5 years' },
    ],
  },
} as const;

/** The folders: home page stack and the tabs on every other page, in order. */
import type glyphs from '../lib/glyphs.json';
export type GlyphName = keyof typeof glyphs;

export type FolderKey = 'research' | 'projects' | 'work' | 'timeline' | 'about' | 'contact';
export interface Folder {
  key: FolderKey; // also the page's address
  label: string;
  fill: string; // folder colour token
  title: string; // page heading
  hint: string; // one line on the folder
  blurb: string; // beside the page heading
  note: string; // handwritten beside the heading
  glyphs: [GlyphName, GlyphName, GlyphName]; // the first also marks the folder on phones
}
export const folders: Folder[] = [
  {
    key: 'about',
    label: 'About',
    fill: 'var(--about)',
    title: 'About me',
    hint: 'Who I am, and my CV',
    blurb: 'Signals, speech, Linux, and ==far too much configuring==.',
    note: 'hi!',
    glyphs: ['waveRight', 'coffeeCup1', 'bug'],
  },
  {
    key: 'timeline',
    label: 'Timeline',
    fill: 'var(--time)',
    title: 'Timeline',
    hint: 'All of it, as a git log',
    blurb: "A scrollable timeline of things I've done and built, ==newest first==.",
    note: 'since 2019',
    glyphs: ['clock', 'shuffle', 'flag'],
  },
  {
    key: 'research',
    label: 'Research',
    fill: 'var(--research)',
    title: 'Research',
    hint: 'Change-point detection, CUSUM',
    blurb: 'Noticing when a signal changes, ==quickly and without false alarms==.',
    note: 'spot the change',
    glyphs: ['signal', 'unhide', 'target'],
  },
  {
    key: 'work',
    label: 'Work',
    fill: 'var(--work)',
    title: 'Work',
    hint: 'SPCRC, Ixigo, open source and entrepreneurship',
    blurb: "An AI internship, research and a student portal at college, and ==the clubs and fests I've helped run==.",
    note: 'kept me busy',
    glyphs: ['suitcase', 'headphone', 'megaphone'],
  },
  {
    key: 'projects',
    label: 'Projects',
    fill: 'var(--proj)',
    title: 'Projects',
    hint: 'Language models, codecs, a shell',
    blurb: 'Language models, an image codec, file sharing and a shell, ==many of them from scratch==.',
    note: 'built these',
    glyphs: ['puzzle', 'chip', 'rocket'],
  },
  {
    // on the home page this one is the footer (components/Footer.astro)
    key: 'contact',
    label: 'Contact',
    fill: 'var(--contact)',
    title: 'Contact',
    hint: 'Email, GitHub, LinkedIn',
    blurb: "I'm open to ==remote, part-time work== until April 2027.",
    note: 'say hi',
    glyphs: ['send', 'message', 'coffeeCup1'],
  },
];

const gh = (repo: string): Link => ({
  label: `github/${repo}`,
  href: `https://github.com/bropal404/${repo}`,
  kind: 'Code',
});

export const entries: Entry[] = [
  {
    id: 'bouncy-game',
    year: 2019,
    lane: 'school',
    kind: 'commit',
    text: "My first game, made in 9th grade. Roughly 1,000 lines of code, written because I was bored, before I'd even studied proper high-school physics.",
    links: [{ label: 'bouncy-game.vercel.app', href: 'https://bouncy-game.vercel.app/', kind: 'Demo' }],
    commitMsg: 'feat: first game, ~1k lines, zero physics classes',
    art: 'bouncy',
    title: 'bouncy-game',
    lang: 'JavaScript',
    summary: 'A browser game where you bounce a ball to win.',
  },
  {
    id: 'covid-builds',
    year: 2020,
    lane: 'school',
    kind: 'commit',
    text: 'Made more stuff during COVID:',
    links: [gh('Checker-Game'), gh('heart'), gh('Meetina')],
    commitMsg: 'feat: checkers, a heart printer and a meeting organiser',
    art: 'covid',
    title: 'Checker-Game · heart · Meetina',
    lang: 'JS · Python · TS',
  },
  {
    id: 'join-iiith',
    year: 2023,
    lane: 'main',
    kind: 'merge',
    mergeFrom: 'school',
    text: 'Got properly into computers. Joined IIIT Hyderabad.',
    commitMsg: "merge: branch 'school' into main",
  },
  {
    id: 'bf-interpreter',
    year: 2024,
    lane: 'projects',
    kind: 'commit',
    text: 'Kept building cool stuff, like a Brainf**k interpreter.',
    links: [gh('brainf--kinterpreter')],
    commitMsg: 'feat: brainf**k interpreter in C',
    art: 'bf',
    title: 'brainf--kinterpreter',
    lang: 'C',
    summary: 'A Brainf**k interpreter in C with a 30,000-cell tape.',
    rank: 2,
  },
  {
    id: 'no-ai-note',
    lane: 'main',
    kind: 'note',
    text: 'Oh, btw: everything below was built without any AI tools.',
    commitMsg: 'docs: note that everything below is hand-written',
  },
  {
    id: 'third-year',
    year: 2025,
    lane: 'main',
    kind: 'note',
    text: 'Third year is where it got interesting.',
    commitMsg: 'docs: third year starts here',
  },
  {
    id: 'spcrc',
    heading: 'Research at SPCRC',
    year: 2025,
    lane: 'research',
    kind: 'commit',
    text: 'Started working with Dr. Arti Yardi on change-point detection for wireless signals.',
    links: [{ label: 'spcrc.iiit.ac.in', href: 'https://spcrc.iiit.ac.in/', kind: 'Website' }],
    commitMsg: 'feat(spcrc): start on change-point detection',
  },
  {
    id: 'dfl',
    heading: 'Flexible Learning portal',
    year: 2025,
    lane: 'work',
    kind: 'commit',
    text: "Built and ran the student portal for IIIT Hyderabad's Division of Flexible Learning: courses, fee payments and student services for 200+ students.",
    links: [{ label: 'dfl.iiit.ac.in', href: 'https://dfl.iiit.ac.in/', kind: 'Website' }],
    commitMsg: 'feat(dfl): ship the student portal to production',
    art: 'dfl',
    org: 'Division of Flexible Learning, IIIT Hyderabad',
    role: 'Systems Admin & Web Developer',
    period: 'Jun – Dec 2025',
    summary:
      'Built and deployed a SvelteKit + PostgreSQL portal where 200+ DFL students manage courses, pay fees and use other student services, on Linux, Docker, Nginx and CI/CD.',
  },
  {
    id: 'landrop',
    heading: 'LAN file sharing',
    year: 2025,
    lane: 'projects',
    kind: 'commit',
    text: 'A command-line tool in C that sends files over a local network: UDP peer discovery, TLS over TCP, trust on first use, and SHA-256 checks.',
    links: [gh('Landrop-clone')],
    commitMsg: 'feat: LAN file transfer over TLS in C',
    art: 'landrop',
    section: 'systems',
    title: 'LAN file sharing',
    lang: 'C',
    summary:
      'A command-line tool in C that sends files over a local network: UDP peer discovery, TLS over TCP, trust on first use, and SHA-256 checks.',
    rank: 1,
  },
  {
    id: 'felicity-gateway',
    year: 2026,
    lane: 'work',
    kind: 'commit',
    text: 'Built the registrations gateway for Felicity, our college fest, on Azure — 11,000+ registrations through a 1,500% traffic spike.',
    links: [{ label: 'felicity.iiit.ac.in', href: 'https://felicity.iiit.ac.in/', kind: 'Website' }],
    commitMsg: 'feat(felicity): registrations gateway on Azure',
    art: 'gateway',
    title: 'Felicity ticketing under a 1,500% surge',
    lang: 'Go · Azure',
    summary:
      'Built and scaled the ticketing infrastructure for Felicity 2026 on Azure and a dedicated VPS: 11,000+ registrations and 6,000+ check-ins through a 1,500% traffic spike, with zero downtime.',
    rank: 4,
    org: 'Felicity, IIIT Hyderabad',
    role: 'Tech Head',
    featured: true,
    period: 'Jan – Mar 2026',
  },
  {
    id: 'ecell',
    year: 2026,
    lane: 'work',
    kind: 'commit',
    text: "Headed events and operations at E-Cell, IIIT Hyderabad: a 10-member team running Megathon, Hyderabad's largest student-run hackathon, for 1,500+ participants.",
    links: [{ label: 'ecell.iiit.ac.in', href: 'https://ecell.iiit.ac.in/', kind: 'Website' }],
    commitMsg: 'feat(ecell): run Megathon for 1,500+ hackers',
    art: 'ecell',
    org: 'E-Cell, IIIT Hyderabad',
    role: 'Head, Events & Operations',
    featured: true,
    period: 'Apr 2025 – Mar 2026',
    summary:
      'Led a 10-member team handling sponsors, logistics and financial planning for Megathon (1,500+ participants), and a 6-member ops team for FAIL?25, a TEDx-style event about failure. Before that, on the Content Team (2024–25).',
  },
  {
    id: 'osdg',
    year: 2026,
    lane: 'work',
    kind: 'commit',
    text: "Ran OSDG, IIIT Hyderabad's largest tech club — partnered with Jane Street, FOSS United and Bhashini on HackIIIT (300+ hackers), Build2Break, and a Linux install fest for 400+ students.",
    links: [{ label: 'osdg.in', href: 'https://osdg.in/', kind: 'Website' }],
    commitMsg: 'feat(osdg): hackathons and a Linux install fest',
    art: 'osdg',
    org: 'OSDG, IIIT Hyderabad',
    role: 'Coordinator',
    featured: true,
    period: 'Mar 2025 – Mar 2026',
    summary:
      "Led a 25-member team at IIIT Hyderabad's largest technical club, with partners Jane Street, FOSS United and Bhashini. Organised HackIIIT 2026 (300+ participants), Build2Break (40+ overnight teams), fresher workshops and a Linux Installation Fest for 400+ students. Before that, on the Tech & Events team (2024–25).",
  },
  {
    id: 'forgetting-hp',
    team: true,
    heading: 'Forgetting Harry Potter',
    year: 2026,
    lane: 'projects',
    kind: 'commit',
    text: 'Made Llama 2 forget Harry Potter with sparse autoencoders: direct recall fell from 43% of test prompts to 11%, for a 3.7% rise in perplexity.',
    links: [gh('forgetting-harry-potter')],
    commitMsg: 'feat: make Llama forget Harry Potter with SAEs',
    art: 'forgetting',
    section: 'ai-ml',
    title: 'Forgetting Harry Potter',
    lang: 'Python',
    summary:
      'Removes Harry Potter knowledge from Llama-2-7B-chat by ablating sparse autoencoder features at inference time: direct recall fell from 43% of test prompts to 11%, for a 3.7% rise in perplexity.',
    rank: 3,
  },
  {
    id: 'ixigo-tts',
    year: 2026,
    lane: 'work',
    kind: 'commit',
    text: 'Worked at Ixigo, building TTS for the voice agents behind TARA, their in-app booking assistant and customer-care agent.',
    commitMsg: 'feat(ixigo): TTS for the TARA voice agents',
    art: 'tts',
    section: 'experience',
    title: 'TARA voice',
    lang: 'TTS',
    summary:
      'Built a Hindi/Hinglish speech corpus from call-centre recordings and LoRA fine-tuned an open-source TTS model for the TARA voice agents. Served with vLLM, it streams first audio in about 140 ms.',
    org: 'Ixigo',
    role: 'AI Research Intern',
    period: 'May – Jul 2026',
    featured: true,
  },
  {
    id: 'gcip',
    team: true,
    heading: 'Green-banking matchmaker',
    year: 2026,
    lane: 'projects',
    kind: 'commit',
    text: "Came back to college and won runner-up at Hyderabad's largest hackathon. The data was synthetic, from a simulated town where every person had a personality.",
    links: [gh('green-customer-insights-platform')],
    commitMsg: 'feat: green customer insights, hackathon runner-up',
    art: 'green',
    section: 'ai-ml',
    title: 'Green-banking matchmaker',
    lang: 'Python',
    summary:
      'Second prize at Megathon 2026 (Lloyds Banking Group): finds retail banking customers suited to green products across 28M+ simulated transactions, generated from a simulated town of people with their own personalities, explains why, and estimates the carbon and money impact.',
    rank: 5,
  },
  {
    id: 'indic-lm',
    heading: 'Hand-scraped Hindi & Nepali LLMs',
    year: 2026,
    lane: 'projects',
    kind: 'commit',
    text: 'Trained a 25M-parameter model from scratch for each language (Hindi and Nepali), with data I scraped myself, then fine-tuned them. The output was poor, but I learnt how every part works.',
    links: [gh('indic-lm')],
    commitMsg: 'feat: train a language model from scratch',
    art: 'lm',
    section: 'ai-ml',
    title: 'Hand-scraped Hindi & Nepali LLMs',
    lang: 'PyTorch',
    summary:
      'A separate 25M-parameter decoder-only model per language in PyTorch, from the data crawl and tokenizer to pretraining and fine-tuning. The output was poor, but I learnt how every part works.',
    rank: 1,
  },
  {
    id: 'dip-codec',
    team: true,
    heading: 'JPEG minus the blurry text',
    year: 2026,
    lane: 'projects',
    kind: 'commit',
    text: 'A JPEG-style codec that is 12% smaller on synthetic text images and 1–3% smaller on real scans and screenshots. Photos stay the same size.',
    links: [gh('dip-project')],
    commitMsg: 'feat: JPEG-style codec with bi-level text blocks',
    art: 'codec',
    section: 'ai-ml',
    title: 'JPEG minus the blurry text',
    lang: 'Python',
    summary:
      'A from-scratch, JPEG-style DCT codec that codes text blocks as bi-level: 12% smaller on synthetic text images, 1–3% on real scans and screenshots, and no change on photos.',
    rank: 4,
  },
  {
    id: 'sae-rag',
    team: true,
    heading: "RAG that doesn't retrieve half the time",
    year: 2026,
    lane: 'projects',
    kind: 'commit',
    text: "Gated RAG with sparse autoencoders: 31.5% accuracy against 31.9% when always retrieving, with half the retrievals.",
    links: [gh('lma-sae-rag-proj')],
    commitMsg: 'feat: gate RAG retrieval with SAE features',
    art: 'rag',
    section: 'ai-ml',
    title: "RAG that doesn't retrieve half the time",
    lang: 'Python',
    summary:
      'Uses sparse autoencoder features from Gemma 3 4B to decide whether to answer, retrieve or abstain before generating. Scores 31.5% against 31.9% when always retrieving, with half the retrievals.',
    rank: 2,
  },
  {
    id: 'psk-paper',
    year: 2026,
    lane: 'main',
    kind: 'merge',
    mergeFrom: 'research',
    text: 'Sequential Change Point Detection for PSK Modulation Switching',
    links: [{ label: 'arXiv:2610.14208', href: 'https://arxiv.org/abs/2610.14208', kind: 'Paper' }],
    art: 'changepoint',
    commitMsg: "merge: branch 'research' into main",
    section: 'research',
    summary:
      'A receiver has to notice, quickly and without false alarms, that a transmitter has switched its modulation. The paper builds two detectors for this and works out how fast and how reliable they are.',
    paper: { authors: ['Gopal Kataria', 'Davin Sequeira', 'Arti Yardi'] },
  },
];

/** Projects shown only on the Projects page (not on the timeline). */
export const extraProjects: Project[] = [
  {
    name: 'Dockerized AI agent swarm',
    href: 'https://github.com/bropal404/agentic-ai-distributed-platform',
    lang: 'Python',
    summary:
      'Agent workflow orchestration: a FastAPI control plane dispatches work to Docker workers that exchange artifacts over Kafka.',
    art: 'swarm',
    section: 'systems',
  },
  {
    name: 'bropesh: a tiny Linux shell in C',
    href: 'https://github.com/bropal404/bropesh',
    lang: 'C',
    summary: 'A small Linux shell in C, written for the Operating Systems course.',
    art: 'shell',
    section: 'systems',
  },
];

/** The Work page: sections and the jobs in them, in order. A string is the id of
 *  an entry above; anything written out here is not on the timeline. */
export interface Job {
  org: string;
  href?: string;
  role?: string; // may contain [text](url) links
  period?: string;
  summary?: string;
  art?: ArtKey;
}
export const workGroups: { label: string; glyph: GlyphName; jobs: (string | Job)[] }[] = [
  { label: 'Corporate Majdoori', glyph: 'suitcase', jobs: ['ixigo-tts'] },
  {
    label: 'College Majdoori',
    glyph: 'signal',
    jobs: [
      {
        org: 'SPCRC, IIIT Hyderabad',
        href: 'https://spcrc.iiit.ac.in/',
        role: 'Undergraduate Researcher, working with [Dr. Arti Yardi](https://sites.google.com/view/artiyardi/home)',
        period: 'May 2025 – Present',
        summary:
          'Working on sequential change-point detection for wireless signals: noticing when a transmitter changes what it is doing, with theoretical guarantees checked against simulations. It has led to a paper on PSK modulation switching.',
        art: 'changepoint',
      },
      'dfl',
    ],
  },
  { label: 'Clubs & Student Bodies', glyph: 'flag', jobs: ['osdg', 'felicity-gateway', 'ecell'] },
];

/** Hackathons and contests, for the Projects page. */
export const awards: { result: string; event: string; note?: string }[] = [
  { result: '2nd', event: 'Megathon 2026', note: 'Lloyds problem statement' },
  { result: '20th', event: 'ANRF AISEHack', note: 'IBM theme, flood detection; 18th in pre-finals' },
];
