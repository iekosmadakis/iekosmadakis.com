import profileData from '../data/profile.json';
import projectsData from '../data/projects.json';

export interface Project {
  slug: string;
  name: string;
  tagline: string;
  description: string;
  category: string;
  tags: string[];
  url: string;
  /** Shown instead of the bare address, e.g. "Chrome Web Store". */
  urlLabel?: string;
  /** Further places to get it, e.g. another browser's store. */
  more?: { label: string; url: string }[];
  github: string | null;
  featured: boolean;
}

export type Track = 'consulting' | 'rnd' | 'ventures';

export interface Role {
  start: string;
  end: string | null;
  org: string;
  short: string;
  role: string;
  track: Track;
  detail: string;
}

export const profile = profileData as typeof profileData & { experience: Role[] };
export const projects = projectsData.projects as Project[];
export const categories = projectsData.categories;
export const featuredProjects = projects.filter((p) => p.featured);

export const categorySlug = (category: string) => category.toLowerCase().replace(/[^a-z0-9]+/g, '-');

/** "https://www.linkedin.com/in/iekosmadakis/" -> "linkedin.com/in/iekosmadakis" */
export const displayUrl = (url: string) =>
  url.replace(/^https?:\/\/(www\.)?/, '').replace(/\/$/, '');

export const pageTitle = (section?: string) =>
  section ? `${section} | ${profile.name}` : `${profile.name} | ServiceNow Consultant & R&D Engineer`;

// Kept under ~920px at 14px Arial so Google's desktop snippet shows it whole.
export const homeDescription =
  'Ioannis E. Kosmadakis: Senior ServiceNow Technical Consultant (SPM, ITSM, SecOps) and R&D engineer in workflow automation and applied AI.';

/* ---------- Record: the career trace (a logic-analyzer view) ---------- */

const months = (ym: string) => {
  const [y, m] = ym.split('-').map(Number);
  return y * 12 + (m - 1);
};

/** "2022-03" -> "2022", a span -> "2022–23", an open span -> "2021–now". */
export const span = (start: string, end: string | null) => {
  const a = start.slice(0, 4);
  if (end === null) return `${a}–now`;
  const b = end.slice(0, 4);
  return a === b ? a : `${a}–${b.slice(2)}`;
};

/** The axis runs from January of the first year to January after the build. */
const built = new Date();
const nowMonth = built.getFullYear() * 12 + built.getMonth();
const axisStart = months('2017-01');
const axisEnd = (built.getFullYear() + 1) * 12;
const pct = (m: number) => Math.round(((m - axisStart) / (axisEnd - axisStart)) * 1000) / 10;

export const axisYears = Array.from(
  { length: axisEnd / 12 - axisStart / 12 },
  (_, i) => axisStart / 12 + i,
);
export const nowAt = pct(nowMonth + 0.5);

export const tracks: { key: Track; label: string }[] = [
  { key: 'consulting', label: 'Consulting' },
  { key: 'rnd', label: 'R&D' },
  { key: 'ventures', label: 'Ventures' },
];

/**
 * Each role as a "high" segment on its track: left edge and width in % of the axis.
 * `fit` is the width in rem its label's longest word needs (11px semibold Geist is
 * about 0.64em a character); a segment narrower than that hides its label rather than cut it.
 */
export const segments = (track: Track) => {
  const roles = profile.experience
    .filter((r) => r.track === track)
    .map((r) => ({ ...r, from: months(r.start), to: r.end === null ? nowMonth + 0.5 : months(r.end) + 1 }));
  return roles
    .map((r) => {
      const longest = Math.max(...r.short.split(' ').map((word) => word.length));
      const fit = Math.min(7, Math.max(2, Math.ceil((longest * 0.64 * 11) / 16 + 0.1)));
      // A past role drawn over this one's start pushes its label past the overlap.
      const covered = Math.max(r.from, ...roles.filter((o) => o.end !== null && o.from < r.from && o.to > r.from).map((o) => o.to));
      return {
        ...r,
        x: pct(r.from),
        w: Math.round((pct(r.to) - pct(r.from)) * 10) / 10,
        pad: Math.round((pct(covered) - pct(r.from)) * 10) / 10,
        open: r.end === null,
        fit,
      };
    })
    .sort((a, b) => a.x - b.x);
};

/** Papers as one-month pulses on the research track. */
export const pulses = profile.papers.map((p) => ({ ...p, x: pct(months(p.date)) }));
export const pulseWidth = pct(axisStart + 1);
