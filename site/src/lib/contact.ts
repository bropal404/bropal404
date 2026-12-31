import { site } from '../data/timeline';
import { url } from './url';

export interface ContactLink {
  key: 'cv' | 'github' | 'linkedin' | 'scholar' | 'email';
  label: string;
  href: string;
}

/** Values still wrapped in {{ }} are TODO placeholders. */
const isSet = (v: string) => v.trim() !== '' && !v.includes('{{');

/** Contact links that have real values, in display order. */
export function contactLinks(): ContactLink[] {
  const { cv, github, linkedin, scholar, email } = site.contact;
  const links: ContactLink[] = [];
  if (isSet(cv)) links.push({ key: 'cv', label: 'CV', href: url(cv) });
  if (isSet(github)) links.push({ key: 'github', label: 'GitHub', href: github });
  if (isSet(linkedin)) links.push({ key: 'linkedin', label: 'LinkedIn', href: linkedin });
  if (isSet(scholar)) links.push({ key: 'scholar', label: 'Google Scholar', href: scholar });
  if (isSet(email)) links.push({ key: 'email', label: 'Email', href: `mailto:${email}` });
  return links;
}
