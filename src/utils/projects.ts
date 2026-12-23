import { getCollection, type CollectionEntry } from "astro:content";
import type { ProjectShape } from "../content.config";
import { shapeAt } from "./shapes";

export type Project = CollectionEntry<"projects">;

const byNewestFirst = (a: Project, b: Project): number =>
  b.data.publishDate.valueOf() - a.data.publishDate.valueOf();

/** Tous les projets, triés du plus récent au plus ancien. */
export async function getSortedProjects(): Promise<Project[]> {
  const projects = await getCollection("projects");
  return projects.sort(byNewestFirst);
}

/** Projet mené sans client, signalé par une mention sur l'accueil et sa page. */
export const isPersonalProject = (project: Project): boolean =>
  project.data.type === "personnel";

/** Projets répartis par nature, chaque groupe du plus récent au plus ancien. */
export async function getProjectsByType(): Promise<{
  clients: Project[];
  personal: Project[];
}> {
  const projects = await getSortedProjects();
  return {
    clients: projects.filter((project) => !isPersonalProject(project)),
    personal: projects.filter(isPersonalProject),
  };
}

/** Nombre maximum de projets en vitrine sur l'accueil (un par symbole △ ○ × □). */
export const MAX_FEATURED_PROJECTS = 4;

/**
 * Les projets mis en avant (featured), du plus récent au plus ancien, limités
 * à MAX_FEATURED_PROJECTS. Les autres restent visibles sur l'index /projets.
 */
export async function getFeaturedProjects(): Promise<Project[]> {
  const projects = await getSortedProjects();
  return projects
    .filter((project) => project.data.featured)
    .slice(0, MAX_FEATURED_PROJECTS);
}

/**
 * Symbole d'un projet : celui du frontmatter `shape`, sinon le cycle
 * △ ○ × □ selon sa position dans la liste.
 */
export function getProjectShape(project: Project, index: number): ProjectShape {
  return project.data.shape ?? shapeAt(index);
}

/** Alias de technos comptés comme une seule (cf. TagList). */
const TECH_ALIASES: Record<string, string> = { sass: "scss" };

export interface ProjectStats {
  count: number;
  technologies: number;
  firstYear: number;
  lastYear: number;
}

/** Chiffres clés d'une liste de projets (nombre, technos distinctes, période). */
export function getProjectStats(projects: Project[]): ProjectStats {
  const technologies = new Set(
    projects.flatMap(({ data }) =>
      data.tags.map((tag) => {
        const key = tag.toLowerCase();
        return TECH_ALIASES[key] ?? key;
      }),
    ),
  );
  const years = projects.map(({ data }) => data.publishDate.getFullYear());

  return {
    count: projects.length,
    technologies: technologies.size,
    firstYear: Math.min(...years),
    lastYear: Math.max(...years),
  };
}
