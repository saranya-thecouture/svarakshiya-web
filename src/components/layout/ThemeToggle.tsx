import { Moon, Sun } from 'lucide-react';
import { useEffect, useState } from 'react';

export const THEME_KEY = 'svarakshiya-theme';

export function useTheme() {
  const [theme, setTheme] = useState<'light' | 'dark'>('light');
  useEffect(() => {
    setTheme(document.documentElement.classList.contains('dark') ? 'dark' : 'light');
  }, []);
  const apply = (next: 'light' | 'dark') => {
    document.documentElement.classList.toggle('dark', next === 'dark');
    try {
      localStorage.setItem(THEME_KEY, next);
    } catch {
      /* storage unavailable */
    }
    setTheme(next);
  };
  return { theme, setTheme: apply };
}

export function ThemeToggle() {
  const { theme, setTheme } = useTheme();
  const dark = theme === 'dark';
  return (
    <button
      type="button"
      aria-label="Toggle color theme"
      onClick={() => setTheme(dark ? 'light' : 'dark')}
      className="relative flex h-9 w-16 shrink-0 items-center rounded-full border border-border bg-surface-2 px-1 transition-colors"
    >
      <span
        className={`flex size-7 items-center justify-center rounded-full bg-card text-brand shadow-xs transition-transform duration-300 ${dark ? 'translate-x-7' : ''}`}
      >
        {dark ? <Moon className="size-4" /> : <Sun className="size-4" />}
      </span>
    </button>
  );
}

export function ThemeIconButton() {
  const { theme, setTheme } = useTheme();
  const dark = theme === 'dark';
  return (
    <button
      type="button"
      aria-label="Toggle color theme"
      onClick={() => setTheme(dark ? 'light' : 'dark')}
      className="flex size-9 items-center justify-center rounded-full border border-border bg-card text-brand shadow-xs transition-colors hover:bg-surface-2"
    >
      {dark ? <Moon className="size-4" /> : <Sun className="size-4" />}
    </button>
  );
}
