/**
 * Tema claro/escuro. A cor de cada tema fica em src/index.css (tokens); aqui só se decide qual vale:
 * a escolha salva no navegador ou, sem escolha, a preferência do sistema. O primeiro valor é
 * aplicado por public/theme.js, antes de a página pintar.
 */

export type Theme = 'light' | 'dark';

export const THEME_KEY = 'cats:tema';
export const DARK_SCHEME_QUERY = '(prefers-color-scheme: dark)';

export function savedTheme(): Theme | null {
  try {
    const value = window.localStorage.getItem(THEME_KEY);
    return value === 'light' || value === 'dark' ? value : null;
  } catch {
    return null;
  }
}

export function saveTheme(theme: Theme): void {
  try {
    window.localStorage.setItem(THEME_KEY, theme);
  } catch {
    // Armazenamento indisponível: o tema vale só até recarregar.
  }
}

export const currentTheme = (): Theme => (document.documentElement.dataset.theme === 'dark' ? 'dark' : 'light');

export function applyTheme(theme: Theme): void {
  document.documentElement.dataset.theme = theme;
}
