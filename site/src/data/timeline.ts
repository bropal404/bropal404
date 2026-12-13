// All site copy lives here. Edit years, text and links in this one file;
// the graph layout, Timeline view and Classic view are all derived from it.

export type Lane = 'main' | 'research' | 'work' | 'projects' | 'school';
export type Kind = 'commit' | 'merge' | 'note' | 'head';
export type Section = 'research' | 'ai-ml' | 'systems' | 'early' | 'experience';
/** Illustrations drawn in src/components/Art.astro. */
export type ArtKey =
  | 'changepoint'
  | 'bouncy' | 'covid' | 'bf' | 'gateway' | 'landrop' | 'forgetting'
  | 'tts' | 'green' | 'lm' | 'codec' | 'rag' | 'osdg' | 'dfl' | 'ecell';

export interface Link {
  label: string; // repo path or host, used as accessible context
  href: string;
  kind?: 'Code' | 'Demo' | 'Paper'; // visible label on the timeline
}

/** A project as listed in the Classic view. */
export interface Project {
  name: string;
  href?: string;
  lang?: string;
  summary: string; // one plain, factual line (from the repo README)
  section: Section;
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
  section?: Section; // where it appears in Classic

  // Optional extras
  heading?: string; // short title shown on the timeline
  title?: string; // project name, used in Classic
  lang?: string; // main language, used in Classic
  summary?: string; // Classic one-liner
  rank?: number; // order inside a Classic group (lower first)
  org?: string; // Experience heading, for `work` entries
  role?: string; // e.g. 'AI Research Intern', shown with the org
  period?: string; // e.g. 'May – Jul 2026', shown in Experience
  featured?: boolean; // highlight: internships and positions of responsibility
  projects?: Project[]; // when one entry covers several projects
  paper?: { authors: string[] }; // marks the highlighted paper merge
}

/** Lanes with their colour token and gutter column (left to right). `school`
 *  (2019–2023) ends before `projects` starts (2024), so they share a column. */
export const lanes: Record<Lane, { color: string; label: string; col: number }> = {
  main: { color: 'var(--main)', label: 'main', col: 0 },
  research: { color: 'var(--research)', label: 'research', col: 1 },
  work: { color: 'var(--work)', label: 'work', col: 2 },
  projects: { color: 'var(--proj)', label: 'projects', col: 3 },
  school: { color: 'var(--school)', label: 'school', col: 3 },
};
/** Number of gutter columns. */
export const laneCols = 4;

export const site = {
  name: 'Gopal Kataria',
  description:
    'Gopal Kataria builds cool things, mostly in AI/ML, Linux and signal processing, at IIIT Hyderabad.',
  heroText:
    'I like building cool stuff around linux, AI/ML, and signal processing.',
  // Second hero line, timeline only; `link` opens the Classic view.
  heroGuide: {
    before: "Here's a scrollable timeline of things I've done and built. Rather view it ",
    link: 'section-wise',
    after: '?',
  },
  about: [
    'ECE Dual Degree @ IIITH. Worked with voice AI at Ixigo. Working on changepoint detection in SPCRC',
  ],
  closing:
    'Got something worth building? Open a branch.',
  // Contact links. Values still wrapped in {{ }} are treated as unset and not rendered.
  contact: {
    github: 'https://github.com/bropal404',
    linkedin: 'https://www.linkedin.com/in/gopalkataria',
    email: 'gopal.kataria@research.iiit.ac.in',
  },
};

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
    text: 'Oh, btw: everything above was built without any AI tools.',
    commitMsg: 'docs: note that everything above is hand-written',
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
    id: 'ecell',
    year: 2025,
    lane: 'work',
    kind: 'commit',
    text: "Headed events and operations at E-Cell, IIIT Hyderabad: a 10-member team running Megathon, Hyderabad's largest student-run hackathon, for 1,500+ participants.",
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
    year: 2025,
    lane: 'work',
    kind: 'commit',
    text: "Ran OSDG, IIIT Hyderabad's largest tech club — partnered with Jane Street, FOSS United and Bhashini on HackIIIT (300+ hackers), Build2Break, and a Linux install fest for 400+ students.",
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
    id: 'dfl',
    heading: 'Flexible Learning portal',
    year: 2025,
    lane: 'work',
    kind: 'commit',
    text: "Built and ran the student portal for IIIT Hyderabad's Division of Flexible Learning: courses, fee payments and student services for 200+ students.",
    commitMsg: 'feat(dfl): ship the student portal to production',
    art: 'dfl',
    org: 'Division of Flexible Learning, IIIT Hyderabad',
    role: 'Systems Admin & Web Developer',
    period: 'Jun – Dec 2025',
    summary:
      'Built and deployed a SvelteKit + PostgreSQL portal where 200+ DFL students manage courses, pay fees and use other student services, on Linux, Docker, Nginx and CI/CD.',
  },
  {
    id: 'felicity-gateway',
    year: 2025,
    lane: 'work',
    kind: 'commit',
    text: 'Built the registrations gateway for Felicity, our college fest, on Azure — 11,000+ registrations through a 1,500% traffic spike.',
    commitMsg: 'feat(felicity): registrations gateway on Azure',
    art: 'gateway',
    section: 'systems',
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
    id: 'landrop',
    heading: 'IIIT LAN movie sharing',
    year: 2025,
    lane: 'projects',
    kind: 'commit',
    text: 'A LAN file-transfer to share ~~pirated movies~~ (CLI written in C): uses UDP peer discovery, TLS over TCP, TOFU and SHA-256.',
    links: [gh('Landrop-clone')],
    commitMsg: 'feat: LAN file transfer over TLS in C',
    art: 'landrop',
    section: 'systems',
    title: 'IIIT LAN movie sharing',
    lang: 'C',
    summary:
      'A LAN file-transfer to share ~~pirated movies~~ (CLI written in C): uses UDP peer discovery, TLS over TCP, TOFU and SHA-256.',
    rank: 1,
  },
  {
    id: 'forgetting-hp',
    heading: 'Forgetting Harry Potter',
    year: 2026,
    lane: 'research',
    kind: 'commit',
    text: 'Knowledge unlearning in language models with sparse autoencoders — cutting Harry Potter recall by 77% without wrecking perplexity.',
    links: [gh('forgetting-harry-potter')],
    commitMsg: 'feat: make Llama forget Harry Potter with SAEs',
    art: 'forgetting',
    section: 'research',
    title: 'Forgetting Harry Potter',
    lang: 'Python',
    summary:
      'Removes Harry Potter knowledge from Llama-2-7B-chat by ablating sparse autoencoder features at inference time, cutting recall by 77%.',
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
    heading: 'Green-banking matchmaker',
    year: 2026,
    lane: 'projects',
    kind: 'commit',
    text: "Came back to college and won runner-up at Hyderabad's largest hackathon. The data was synthetic: a simulated SimCity where every person was given a personality.",
    links: [gh('green-customer-insights-platform')],
    commitMsg: 'feat: green customer insights, hackathon runner-up',
    art: 'green',
    section: 'ai-ml',
    title: 'Green-banking matchmaker',
    lang: 'Python',
    summary:
      'Second prize at Megathon 2026 (Lloyds Banking Group): finds retail banking customers suited to green products across 28M+ simulated transactions, generated by simulating a SimCity of people with assigned personalities, explains why, and estimates the carbon and money impact.',
    rank: 5,
  },
  {
    id: 'indic-lm',
    heading: 'Hand-scraped Hindi & Nepali LLMs',
    year: 2026,
    lane: 'projects',
    kind: 'commit',
    text: 'Trained a 25M-parameter model from scratch for each language (Hindi and Nepali), with data I scraped myself, then fine-tuned them. They worked trash, but I learnt a lot.',
    links: [gh('indic-lm')],
    commitMsg: 'feat: train a language model from scratch',
    art: 'lm',
    section: 'ai-ml',
    title: 'Hand-scraped Hindi & Nepali LLMs',
    lang: 'PyTorch',
    summary:
      'A separate 25M-parameter decoder-only model per language in PyTorch, from the data crawl and tokenizer to pretraining and fine-tuning. The output was trash, but I learnt a lot.',
    rank: 1,
  },
  {
    id: 'dip-codec',
    heading: 'JPEG minus the blurry text',
    year: 2026,
    lane: 'projects',
    kind: 'commit',
    text: 'A JPEG-style codec that takes 12% less space on text-only images, with just a 2% penalty on natural ones.',
    links: [gh('dip-project')],
    commitMsg: 'feat: JPEG-style codec with bi-level text blocks',
    art: 'codec',
    section: 'ai-ml',
    title: 'JPEG minus the blurry text',
    lang: 'Python',
    summary:
      'A from-scratch, JPEG-style DCT codec that codes text blocks as bi-level — 12% smaller on text-only images with only a 2% penalty on natural images.',
    rank: 4,
  },
  {
    id: 'sae-rag',
    heading: "RAG that doesn't retrieve half the time",
    year: 2026,
    lane: 'research',
    kind: 'commit',
    text: "Gated RAG with sparse autoencoders: only 1% accuracy lost while retrieving just 50% of the time, because why retrieve when the model already knows the answer?",
    links: [gh('lma-sae-rag-proj')],
    commitMsg: 'feat: gate RAG retrieval with SAE features',
    art: 'rag',
    section: 'research',
    title: "RAG that doesn't retrieve half the time",
    lang: 'Python',
    summary:
      'Uses sparse autoencoder features from Gemma 3 4B to decide whether to answer, retrieve or abstain before generating. Retrieves only 50% of the time for a 1% accuracy loss.',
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
    paper: { authors: ['Gopal Kataria', 'Davin Sequeira', 'Arti Yardi'] },
  },
  {
    id: 'head',
    lane: 'main',
    kind: 'head',
    text: "That's HEAD for now. Currently: my desktop.",
    links: [{ label: 'github/dotfiles', href: 'https://github.com/bropal404/dotfiles/tree/main', kind: 'Code' }],
    commitMsg: "merge: branches 'projects' and 'work' into main",
    title: 'Dune-themed Hyprland desktop',
    lang: 'QML',
    summary: 'A Hyprland and Quickshell desktop environment themed after Dune.',
    rank: 3,
  },
];

/** Projects shown only in the Classic view (not on the timeline). */
export const extraProjects: Project[] = [
  {
    name: 'Dockerized AI agent swarm',
    href: 'https://github.com/bropal404/agentic-ai-distributed-platform',
    lang: 'Python',
    summary:
      'Agent workflow orchestration: a FastAPI control plane dispatches work to Docker workers that exchange artifacts over Kafka.',
    section: 'systems',
  },
  {
    name: 'bropesh: a tiny Linux shell in C',
    href: 'https://github.com/bropal404/bropesh',
    lang: 'C',
    summary: 'A small Linux shell in C, written for the Operating Systems course.',
    section: 'systems',
  },
];

/** Hackathons and contests, for the Classic view. */
export const awards: { result: string; event: string; note?: string }[] = [
  { result: '2nd', event: 'Megathon 2026', note: 'Lloyds problem statement' },
  { result: '20th', event: 'ANRF AISEHack', note: 'IBM theme, flood detection; 18th in pre-finals' },
  { result: '337th', event: 'Goldman Sachs India Hackathon', note: 'of 16,000+' },
  { result: 'Semifinal', event: 'Google Big Code', note: 'top 1,500 coders' },
  { result: 'Semifinal', event: 'Flipkart GRiD 8.0', note: 'top 1,600 teams' },
];
