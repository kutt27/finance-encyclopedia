import { initProgressUI } from './progress';

/** Shared client boot: paint progress on every page, and mark the
 *  current concept as seen when the layout tells us which one it is. */
initProgressUI(document.documentElement.dataset.progressSlug || undefined);
