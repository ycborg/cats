// @vitest-environment jsdom
import { readFileSync } from 'node:fs';
import { beforeEach, describe, expect, test } from 'vitest';
import { THEME_KEY, applyTheme, currentTheme, saveTheme, savedTheme } from '../src/utils/theme';

const initialScript = readFileSync('public/theme.js', 'utf8');

/** Roda public/theme.js como o navegador faria ao abrir a página. */
function openPage(systemDark: boolean) {
  window.matchMedia = ((query: string) => ({ matches: systemDark, media: query })) as unknown as typeof window.matchMedia;
  new Function(initialScript)();
}

beforeEach(() => {
  localStorage.clear();
  delete document.documentElement.dataset.theme;
});

describe('tema ao abrir a página', () => {
  test.each([
    [true, 'dark'],
    [false, 'light'],
  ] as const)('sem escolha salva, segue o sistema (escuro: %s → %s)', (systemDark, expected) => {
    openPage(systemDark);
    expect(currentTheme()).toBe(expected);
  });

  test.each(['dark', 'light'] as const)('a escolha salva (%s) vence a do sistema', (choice) => {
    saveTheme(choice);
    openPage(choice === 'light');
    expect(currentTheme()).toBe(choice);
  });

  test('valor inválido salvo é ignorado', () => {
    localStorage.setItem(THEME_KEY, 'roxo');
    openPage(true);
    expect(savedTheme()).toBeNull();
    expect(currentTheme()).toBe('dark');
  });
});

test('applyTheme troca o tema da página', () => {
  applyTheme('dark');
  expect(currentTheme()).toBe('dark');
  applyTheme('light');
  expect(currentTheme()).toBe('light');
});
