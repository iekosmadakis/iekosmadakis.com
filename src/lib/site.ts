import profileData from '../data/profile.json';
import projectsData from '../data/projects.json';

export interface Highlight {
  year: string;
  title: string;
  detail?: string;
}

export interface Project {
  slug: string;
  name: string;
  tagline: string;
  description: string;
  category: string;
  tags: string[];
  url: string;
  github: string | null;
  featured: boolean;
}

export const profile = profileData as typeof profileData & { highlights: Highlight[] };
export const projects = projectsData.projects as Project[];
export const categories = projectsData.categories;
export const featuredProjects = projects.filter((p) => p.featured);

/** Highlights oldest-first, for time axes. */
export const highlightsChronological = [...profile.highlights].reverse();

export const categorySlug = (category: string) => category.toLowerCase().replace(/[^a-z0-9]+/g, '-');

/** "https://www.linkedin.com/in/iekosmadakis/" -> "linkedin.com/in/iekosmadakis" */
export const displayUrl = (url: string) =>
  url.replace(/^https?:\/\/(www\.)?/, '').replace(/\/$/, '');

export const pageTitle = (section?: string) =>
  section ? `${section} | ${profile.name}` : `${profile.name} | ServiceNow Consultant & R&D Engineer`;

// Kept under ~920px at 14px Arial so Google's desktop snippet shows it whole.
export const homeDescription =
  'Ioannis E. Kosmadakis: Senior ServiceNow Technical Consultant (SPM, ITSM, SecOps) and R&D engineer in workflow automation and applied AI.';
