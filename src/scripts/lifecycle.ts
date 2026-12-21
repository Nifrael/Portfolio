/**
 * Cycle de vie des scripts avec le ClientRouter d'Astro : un module ne
 * s'exécute qu'une fois, mais le DOM est remplacé à chaque navigation.
 *
 * `onPageLoad` lance `init` au premier affichage puis après chaque navigation
 * (`astro:page-load`), avec un signal annulé juste avant la page suivante :
 * les écouteurs posés sur `document` ou `window` avec `{ signal }` ne
 * s'accumulent donc pas d'une page à l'autre.
 */
export function onPageLoad(init: (signal: AbortSignal) => void): void {
  let controller: AbortController | undefined;

  document.addEventListener("astro:page-load", () => {
    controller?.abort();
    controller = new AbortController();
    init(controller.signal);
  });
}
