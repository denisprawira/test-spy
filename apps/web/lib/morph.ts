/**
 * Shared-element morph between a product photo and the item page hero.
 *
 * Only the clicked card may carry the name at the moment the view transition
 * snapshots the old page (duplicate names abort the transition), so the name is
 * assigned on click rather than rendered on every card.
 */
export const MORPH_NAME = "item-photo";

export function armMorph(el: HTMLElement | null) {
  if (!el || typeof document === "undefined" || !("startViewTransition" in document)) return;
  document.querySelectorAll<HTMLElement>("[data-morph]").forEach((n) => {
    n.style.setProperty("view-transition-name", "none");
  });
  el.style.setProperty("view-transition-name", MORPH_NAME);
  el.style.setProperty("view-transition-class", "morph");
}
