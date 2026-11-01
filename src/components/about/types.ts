import type { CollectionEntry } from "astro:content";

/** Étape du parcours professionnel (fil néon), cf. `src/content/parcours.yaml`. */
export type ParcoursStep = CollectionEntry<"parcours">["data"];

/** Étape de formation (frise horizontale), cf. `src/content/formation.yaml`. */
export type FormationStep = CollectionEntry<"formation">["data"];

/** Carte de compétence avec ses technos, cf. `src/content/competences.yaml`. */
export type ShapeCard = CollectionEntry<"competences">["data"];
