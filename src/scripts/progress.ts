/**
 * Progress store. localStorage only, no accounts.
 * Shape: { [conceptSlug]: { seen: boolean, quizScore?: number, quizTotal?: number } }
 */
export interface ProgressEntry {
  seen: boolean;
  quizScore?: number;
  quizTotal?: number;
  updated?: number;
}

export type ProgressState = Record<string, ProgressEntry>;

const KEY = 'fe.progress.v1';

export function load(): ProgressState {
  try {
    return JSON.parse(localStorage.getItem(KEY) || '{}') as ProgressState;
  } catch {
    return {};
  }
}

function save(state: ProgressState) {
  localStorage.setItem(KEY, JSON.stringify(state));
  window.dispatchEvent(new CustomEvent('fe:progress'));
}

export function markSeen(slug: string) {
  const state = load();
  const entry = state[slug] ?? { seen: false };
  if (!entry.seen) {
    entry.seen = true;
    entry.updated = Date.now();
    state[slug] = entry;
    save(state);
  }
}

export function recordQuiz(slug: string, score: number, total: number) {
  const state = load();
  const entry = state[slug] ?? { seen: true };
  const prev = entry.quizScore ?? 0;
  entry.quizScore = Math.max(prev, score);
  entry.quizTotal = total;
  entry.seen = true;
  entry.updated = Date.now();
  state[slug] = entry;
  save(state);
}

export function isSeen(state: ProgressState, slug: string): boolean {
  return Boolean(state[slug]?.seen);
}

export function countSeen(state: ProgressState, slugs: string[]): number {
  return slugs.reduce((n, slug) => n + (state[slug]?.seen ? 1 : 0), 0);
}

export function reset() {
  localStorage.removeItem(KEY);
  window.dispatchEvent(new CustomEvent('fe:progress'));
}

/** Wire up buttons that carry data-progress attributes. */
export function initProgressUI(slug?: string) {
  if (slug) markSeen(slug);

  const paint = () => {
    const state = load();
    for (const el of document.querySelectorAll<HTMLElement>('[data-progress-track]')) {
      const slugs = (el.dataset.slugs || '').split(',').filter(Boolean);
      const done = countSeen(state, slugs);
      const pct = slugs.length ? Math.round((done / slugs.length) * 100) : 0;
      const bar = el.querySelector<HTMLElement>('.progress > span');
      if (bar) bar.style.width = `${pct}%`;
      const out = el.querySelector<HTMLElement>('[data-progress-count]');
      if (out) out.textContent = `${done} / ${slugs.length}`;
    }
    for (const el of document.querySelectorAll<HTMLElement>('[data-seen]')) {
      el.dataset.seen = state[el.dataset.slug || '']?.seen ? 'true' : 'false';
    }
  };

  paint();
  window.addEventListener('fe:progress', paint);

  for (const btn of document.querySelectorAll<HTMLButtonElement>('[data-reset]')) {
    btn.addEventListener('click', () => {
      if (confirm('Reset all saved progress?')) {
        reset();
      }
    });
  }
}
