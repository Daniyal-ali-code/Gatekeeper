import { create } from 'zustand';
import { persist } from 'zustand/middleware';

export type Theme = 'light' | 'dark' | 'system';

interface ThemeState {
  theme: Theme;
  /** The theme actually rendered once `system` is resolved. */
  resolvedTheme: 'light' | 'dark';
  setTheme: (theme: Theme) => void;
  /** Applies the current theme to <html> and keeps it in sync with the OS. */
  initialize: () => () => void;
}

function prefersDark(): boolean {
  return window.matchMedia('(prefers-color-scheme: dark)').matches;
}

function resolve(theme: Theme): 'light' | 'dark' {
  if (theme === 'system') return prefersDark() ? 'dark' : 'light';
  return theme;
}

function applyToDocument(resolved: 'light' | 'dark'): void {
  document.documentElement.classList.toggle('dark', resolved === 'dark');
  document.documentElement.style.colorScheme = resolved;
}

export const useThemeStore = create<ThemeState>()(
  persist(
    (set, get) => ({
      theme: 'system',
      resolvedTheme: 'light',

      setTheme: (theme) => {
        const resolved = resolve(theme);
        applyToDocument(resolved);
        set({ theme, resolvedTheme: resolved });
      },

      initialize: () => {
        const resolved = resolve(get().theme);
        applyToDocument(resolved);
        set({ resolvedTheme: resolved });

        // Follow the OS while the user is on "system".
        const media = window.matchMedia('(prefers-color-scheme: dark)');
        const onChange = () => {
          if (get().theme !== 'system') return;
          const next = prefersDark() ? 'dark' : 'light';
          applyToDocument(next);
          set({ resolvedTheme: next });
        };

        media.addEventListener('change', onChange);
        return () => media.removeEventListener('change', onChange);
      },
    }),
    {
      // Matches the pre-paint script in index.html that avoids a theme flash.
      name: 'uap-theme',
      partialize: (state) => ({ theme: state.theme }),
      // Persist the bare string so the inline <head> script can read it cheaply.
      storage: {
        getItem: (name) => {
          const value = localStorage.getItem(name);
          return value ? { state: { theme: value as Theme }, version: 0 } : null;
        },
        setItem: (name, value) => {
          localStorage.setItem(name, (value.state as { theme: Theme }).theme);
        },
        removeItem: (name) => localStorage.removeItem(name),
      },
    },
  ),
);
