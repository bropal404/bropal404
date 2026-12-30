import type { APIRoute } from 'astro';
import { url } from '../lib/url';

/** Pages are open to everyone; photos of Gopal are off limits to all crawlers. */
export const GET: APIRoute = ({ site }) =>
  new Response(`User-agent: *\nAllow: /\nDisallow: ${url('photos/')}\nDisallow: ${url('gopal.jpg')}\n\nSitemap: ${new URL(url('sitemap.xml'), site)}\n`);
