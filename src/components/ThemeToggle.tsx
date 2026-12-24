import { Moon, Sun } from 'lucide-react';
import { useTheme } from '../hooks/useTheme';

/** Interruptor de tema, fixo no canto inferior direito. */
export function ThemeToggle() {
  const { theme, toggleTheme } = useTheme();
  const dark = theme === 'dark';
  const ActiveIcon = dark ? Moon : Sun;

  return (
    <button
      type="button"
      role="switch"
      aria-checked={dark}
      aria-label="Modo escuro"
      title={dark ? 'Mudar para o modo claro' : 'Mudar para o modo escuro'}
      onClick={toggleTheme}
      className="fixed right-4 bottom-4 z-40 h-11 w-20 rounded-full border border-line-strong bg-surface shadow-[0_6px_18px_-6px_rgba(15,20,30,0.4)] transition-colors duration-200 [view-transition-name:theme-toggle] hover:border-ink/40 focus-visible:ring-4 focus-visible:ring-ink/25 focus-visible:outline-none print:hidden"
    >
      <span className="absolute inset-0 flex items-center justify-between px-3 text-muted" aria-hidden="true">
        <Sun className="size-[18px]" />
        <Moon className="size-[18px]" />
      </span>
      {/* Tem nome próprio na transição: desliza enquanto a página muda de cor (ver index.css). */}
      <span
        className={`absolute top-[3px] flex size-9 items-center justify-center rounded-full bg-ink text-on-ink [view-transition-name:theme-thumb] ${
          dark ? 'right-[3px]' : 'left-[3px]'
        }`}
        aria-hidden="true"
      >
        <ActiveIcon className="size-5" />
      </span>
    </button>
  );
}
