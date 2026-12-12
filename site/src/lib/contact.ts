import { site } from '../data/timeline';

export interface ContactLink {
  key: 'github' | 'linkedin' | 'email';
  label: string;
  href: string;
}

/** Values still wrapped in {{ }} are TODO placeholders. */
const isSet = (v: string) => v.trim() !== '' && !v.includes('{{');

/** Contact links that have real values, in display order. */
export function contactLinks(): ContactLink[] {
  const { github, linkedin, email } = site.contact;
  const links: ContactLink[] = [];
  if (isSet(github)) links.push({ key: 'github', label: 'GitHub', href: github });
  if (isSet(linkedin)) links.push({ key: 'linkedin', label: 'LinkedIn', href: linkedin });
  if (isSet(email)) links.push({ key: 'email', label: 'Email', href: `mailto:${email}` });
  return links;
}
