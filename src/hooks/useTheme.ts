import { useCallback, useEffect, useState } from 'react';
import type { Theme } from '../utils/theme';
import { DARK_SCHEME_QUERY, applyTheme, currentTheme, saveTheme, savedTheme } from '../utils/theme';

/** Tema atual e a troca. Enquanto a pessoa não escolher, acompanha o sistema ao vivo. */
export function useTheme(): { theme: Theme; toggleTheme: () => void } {
  const [theme, setTheme] = useState<Theme>(currentTheme);

  const change = useCallback((next: Theme) => {
    applyTheme(next);
    setTheme(next);
  }, []);

  useEffect(() => {
    const media = window.matchMedia(DARK_SCHEME_QUERY);
    const followSystem = () => {
      if (savedTheme() === null) change(media.matches ? 'dark' : 'light');
    };
    media.addEventListener('change', followSystem);
    return () => media.removeEventListener('change', followSystem);
  }, [change]);

  const toggleTheme = useCallback(() => {
    const next = theme === 'dark' ? 'light' : 'dark';
    saveTheme(next);
    change(next);
  }, [theme, change]);

  return { theme, toggleTheme };
}
