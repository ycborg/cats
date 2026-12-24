import type { RefObject } from 'react';
import { useEffect, useState } from 'react';

interface FitOptions {
  /** Respiro entre o elemento e a borda inferior da tela. */
  bottomGap: number;
  /** Altura mínima, para telas pequenas não espremerem o conteúdo. */
  minHeight: number;
}

/**
 * Altura que faz um elemento sticky caber inteiro na tela com a página no topo, logo abaixo do
 * header. É a mesma durante toda a rolagem: só muda se a janela mudar de tamanho.
 */
export function useViewportFitHeight(
  ref: RefObject<HTMLElement | null>,
  enabled: boolean,
  { bottomGap, minHeight }: FitOptions,
): number | undefined {
  const [height, setHeight] = useState<number | undefined>(undefined);

  useEffect(() => {
    if (!enabled) {
      setHeight(undefined);
      return;
    }

    const measure = () => {
      // Mede pelo pai, que não é sticky: a posição dele na página não depende da rolagem.
      const parent = ref.current?.parentElement;
      if (!parent) return;
      const pageTop = parent.getBoundingClientRect().top + window.scrollY;
      setHeight(Math.max(minHeight, Math.round(window.innerHeight - pageTop - bottomGap)));
    };

    measure();
    window.addEventListener('resize', measure);
    return () => window.removeEventListener('resize', measure);
  }, [ref, enabled, bottomGap, minHeight]);

  return height;
}
