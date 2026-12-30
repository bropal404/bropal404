import type { APIRoute } from 'astro';
import { folders } from '../data/timeline';
import { url } from '../lib/url';

/** Pages worth indexing. */
const pages = ['', ...folders.map((f) => `${f.key}/`)];

export const GET: APIRoute = ({ site }) =>
  new Response(
    `<?xml version="1.0" encoding="UTF-8"?>
<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">
${pages.map((p) => `  <url><loc>${new URL(url(p), site)}</loc></url>`).join('\n')}
</urlset>
`,
    { headers: { 'Content-Type': 'application/xml' } },
  );
