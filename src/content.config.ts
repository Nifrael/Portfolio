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

/** Nature d'un projet : commande d'un client ou initiative personnelle. */
export const PROJECT_TYPES = ["client", "personnel"] as const;

const projects = defineCollection({
  loader: glob({
    pattern: "**/[^_]*.{md,mdx}",
    base: "./src/content/projects",
  }),
  schema: ({ image }) => {
    const picture = z.object({ src: image(), alt: z.string() });

    return z.object({
      title: z.string(),
      description: z.string().max(250),
      publishDate: z.coerce.date(),
      // Obligatoire : range le projet dans l'un des groupes de /projets
      type: z.enum(PROJECT_TYPES),
      featured: z.boolean().default(false),
      shape: z.enum(PROJECT_SHAPES).optional(),
      tags: z.array(z.string()),
      // Captures du site en ligne (desktop 1440×900, mobile 390×844) : la paire
      // alimente DeviceMockup, la desktop seule la bande au survol de /projets
      screenshots: z.object({
        desktop: picture,
        mobile: picture,
      }),
      // Emblème du client (logo sans le nom), composé sur le fond de sa charte
      // et placé pour la forme du projet : affiché dans le corps de sa page
      logo: picture.optional(),
      links: z
        .object({
          live: z.url().optional(),
          repository: z.url().optional(),
        })
        .optional(),
    });
  },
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

// Offres de la page Tarifs, regroupées par section. Chaque offre affiche soit
// un prix (`prix`, avec `unite` et `prefixe` éventuels), soit un libellé
// (« Sur devis »…).
export const OFFER_SECTIONS = [
  "creation",
  "hebergement",
  "maintenance",
] as const;
export type OfferSection = (typeof OFFER_SECTIONS)[number];

/** Silhouettes de l'ouverture de la page Tarifs (cf. OfferSketch). */
export const OFFER_SKETCHES = ["page", "site", "application"] as const;
export type OfferSketch = (typeof OFFER_SKETCHES)[number];

const offres = defineCollection({
  loader: file("src/content/offres.yaml"),
  schema: z
    .object({
      order,
      section: z.enum(OFFER_SECTIONS),
      titre: z.string(),
      prix: z.number().nonnegative().optional(),
      prefixe: z.string().optional(),
      unite: z.string().optional(),
      libelle: z.string().optional(),
      texte: z.string(),
      inclus: z.array(z.string()).default([]),
      // Seconde formule dans la même carte (carnet de modifications)
      complement: z
        .object({
          titre: z.string(),
          prix: z.number().nonnegative(),
          unite: z.string(),
          texte: z.string(),
        })
        .optional(),
      note: z.string().optional(),
      lien: z.object({ href: z.string(), label: z.string() }).optional(),
      // Silhouette affichée en ouverture de page
      croquis: z.enum(OFFER_SKETCHES).optional(),
      // Carte mise en avant (bordure accent)
      accent: z.boolean().default(false),
    })
    .refine(
      (offre) => (offre.prix === undefined) !== (offre.libelle === undefined),
      {
        message: "Une offre a soit un `prix`, soit un `libelle`, pas les deux.",
      },
    ),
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
  offres,
  about,
};
