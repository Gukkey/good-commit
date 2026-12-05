import { useState, useEffect } from 'react';
import { useLocalStorage } from './useLocalStorage';

const QUERY = '(prefers-color-scheme: dark)';

export const THEMES = ['light', 'dark', 'system'];

export function getNextTheme(theme) {
  const index = THEMES.indexOf(theme);
  return THEMES[(index + 1) % THEMES.length];
}

export function useTheme() {
  const [storedTheme, setStoredTheme] = useLocalStorage('goodcommit_theme', 'system');
  const theme = THEMES.includes(storedTheme) ? storedTheme : 'system';

  const [systemTheme, setSystemTheme] = useState(() =>
    window.matchMedia(QUERY).matches ? 'dark' : 'light'
  );

  // Follow OS theme changes live while in system mode (and keep the
  // derived value fresh whenever the user switches back to system).
  useEffect(() => {
    const media = window.matchMedia(QUERY);
    const onChange = (event) => {
      setSystemTheme(event.matches ? 'dark' : 'light');
    };
    media.addEventListener('change', onChange);
    return () => media.removeEventListener('change', onChange);
  }, []);

  const isDark = theme === 'system' ? systemTheme === 'dark' : theme === 'dark';

  useEffect(() => {
    document.documentElement.classList.toggle('dark', isDark);
  }, [isDark]);

  return { theme, setTheme: setStoredTheme, isDark };
}
