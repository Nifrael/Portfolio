/** Adresse lisible d'une URL : sans protocole ni barre oblique finale. */
export function formatDisplayUrl(url: string): string {
  return url.replace(/^https?:\/\//, "").replace(/\/$/, "");
}
