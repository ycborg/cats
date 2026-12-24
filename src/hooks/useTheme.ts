import { useCallback, useEffect, useState } from 'react';
import { flushSync } from 'react-dom';
import type { Theme } from '../utils/theme';
import { DARK_SCHEME_QUERY, applyTheme, currentTheme, saveTheme, savedTheme } from '../utils/theme';

/** Tema atual e a troca. Enquanto a pessoa não escolher, acompanha o sistema ao vivo. */
export function useTheme(): { theme: Theme; toggleTheme: () => void } {
  const [theme, setTheme] = useState<Theme>(currentTheme);

  const change = useCallback((next: Theme) => {
    const update = () => applyTheme(next, () => flushSync(() => setTheme(next)));
    // A página inteira vira uma imagem e se dissolve na nova: tudo troca de cor no mesmo compasso.
    // Sem suporte no navegador, a troca é instantânea, mas também por igual.
    if (document.startViewTransition) document.startViewTransition(update);
    else update();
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
    // Lê a escolha salva, que já está atualizada mesmo com uma transição em andamento.
    const next = (savedTheme() ?? currentTheme()) === 'dark' ? 'light' : 'dark';
    saveTheme(next);
    change(next);
  }, [change]);

  return { theme, toggleTheme };
}
