import { useSyncExternalStore } from 'react';

/** 'system' follows the device setting; the other two pin the theme. */
export type ThemeMode = 'light' | 'dark' | 'system';

// Also read by the inline script in index.html, which applies the theme before first paint.
const KEY = 'alhamad:theme';
const media = window.matchMedia('(prefers-color-scheme: dark)');
const listeners = new Set<() => void>();

function readMode(): ThemeMode {
  const v = localStorage.getItem(KEY);
  return v === 'light' || v === 'dark' ? v : 'system';
}

let mode = readMode();

const resolve = (m: ThemeMode): 'light' | 'dark' => (m === 'system' ? (media.matches ? 'dark' : 'light') : m);

function apply() {
  const t = resolve(mode);
  document.documentElement.dataset.theme = t;
  document.querySelector('meta[name="theme-color"]')?.setAttribute('content', t === 'dark' ? '#141213' : '#ffffff');
  listeners.forEach((l) => l());
}

media.addEventListener('change', () => mode === 'system' && apply());
apply();

export function setThemeMode(next: ThemeMode) {
  mode = next;
  if (next === 'system') localStorage.removeItem(KEY);
  else localStorage.setItem(KEY, next);
  apply();
}

const subscribe = (l: () => void) => {
  listeners.add(l);
  return () => listeners.delete(l);
};

/** Current mode, the theme actually shown, and a one-tap flip between light and dark. */
export function useTheme() {
  const current = useSyncExternalStore(subscribe, () => mode);
  const resolved = useSyncExternalStore(subscribe, () => resolve(mode));
  return {
    mode: current,
    resolved,
    setMode: setThemeMode,
    toggle: () => setThemeMode(resolved === 'dark' ? 'light' : 'dark'),
  };
}
