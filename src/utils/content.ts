import {
  getCollection,
  type CollectionEntry,
  type CollectionKey,
} from "astro:content";

/** Collections dont les entrées portent un champ `order`. */
type OrderedCollection = {
  [K in CollectionKey]: CollectionEntry<K>["data"] extends { order: number }
    ? K
    : never;
}[CollectionKey];

/**
 * Données d'une collection triées par `order` croissant. Nécessaire car Astro
 * trie les entrées par identifiant, pas dans l'ordre du fichier source.
 */
export async function getOrderedData<C extends OrderedCollection>(
  collection: C,
): Promise<CollectionEntry<C>["data"][]> {
  const entries = await getCollection(collection);
  return entries.map(({ data }) => data).sort((a, b) => a.order - b.order);
}
