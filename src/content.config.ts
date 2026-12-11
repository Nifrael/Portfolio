import { defineCollection } from "astro:content";
import { z } from "astro/zod";
import { file, glob } from "astro/loaders";

/** Symboles géométriques associés aux projets featured (cf. ShapeSymbol). */
export const PROJECT_SHAPES = [
  "triangle",
  "circle",
  "cross",
  "square",
] as const;
export type ProjectShape = (typeof PROJECT_SHAPES)[number];

const projects = defineCollection({
  loader: glob({
    pattern: "**/[^_]*.{md,mdx}",
    base: "./src/content/projects",
  }),
  schema: ({ image }) =>
    z.object({
      title: z.string(),
      description: z.string().max(250),
      publishDate: z.coerce.date(),
      featured: z.boolean().default(false),
      shape: z.enum(PROJECT_SHAPES).optional(),
      tags: z.array(z.string()),
      cover: z.object({
        src: image(),
        alt: z.string(),
      }),
      // Visuel dédié à la vitrine de l'accueil (découpé dans le symbole),
      // `cover` sinon
      featuredCover: z
        .object({
          src: image(),
          alt: z.string(),
        })
        .optional(),
      links: z
        .object({
          live: z.url().optional(),
          repository: z.url().optional(),
        })
        .optional(),
    }),
});

// Contenus de la page À propos. Astro trie les entrées par clé : l'ordre
// d'affichage vient du champ `order` (cf. getOrderedData), et le symbole
// (△ ○ × □) de la position (cf. shapeAt).
const order = z.number().int().positive();
const parcours = defineCollection({
  loader: file("src/content/parcours.yaml"),
  schema: z.object({
    order,
    periode: z.string(),
    titre: z.string(),
    lieu: z.string(),
    texte: z.string(),
  }),
});

const formation = defineCollection({
  loader: file("src/content/formation.yaml"),
  schema: z.object({
    order,
    // Nombre (2012) ou plage ("2020 — 2022")
    annee: z.coerce.string(),
    diplome: z.string(),
    ecole: z.string(),
    texte: z.string(),
  }),
});

const competences = defineCollection({
  loader: file("src/content/competences.yaml"),
  schema: z.object({
    order,
    titre: z.string(),
    texte: z.string(),
    tags: z.array(z.string()).min(1),
  }),
});

// Forfaits de maintenance de la page Tarifs
const forfaits = defineCollection({
  loader: file("src/content/forfaits.yaml"),
  schema: z.object({
    order,
    nom: z.string(),
    prix: z.number().positive(),
    accroche: z.string(),
    conseille: z.boolean().default(false),
    inclus: z.array(z.string()).min(1),
  }),
});

// Blocs de prose de la page À propos (intro…), rendus via <Content />
const about = defineCollection({
  loader: glob({ pattern: "*.md", base: "./src/content/about" }),
});

export const collections = {
  projects,
  parcours,
  formation,
  competences,
  forfaits,
  about,
};
