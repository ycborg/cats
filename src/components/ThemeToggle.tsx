import { Moon, Sun } from 'lucide-react';
import { useTheme } from '../hooks/useTheme';

/** Interruptor de tema, fixo no canto inferior direito. A área de toque é maior que o desenho. */
export function ThemeToggle() {
  const { theme, toggleTheme } = useTheme();
  const dark = theme === 'dark';
  const Icon = dark ? Moon : Sun;

  return (
    <button
      type="button"
      role="switch"
      aria-checked={dark}
      aria-label="Modo escuro"
      title={dark ? 'Mudar para o modo claro' : 'Mudar para o modo escuro'}
      onClick={toggleTheme}
      className="fixed right-4 bottom-4 z-40 h-7 w-12 rounded-full border border-line-strong bg-surface p-0.5 shadow-[0_4px_12px_-4px_rgba(15,20,30,0.35)] transition-colors duration-200 before:absolute before:-inset-2 hover:border-ink/40 focus-visible:ring-4 focus-visible:ring-ink/25 focus-visible:outline-none print:hidden"
    >
      <span
        className={`flex size-[22px] items-center justify-center rounded-full bg-ink text-on-ink transition-transform duration-200 ease-out ${
          dark ? 'translate-x-5' : ''
        }`}
      >
        <Icon className="size-3.5" aria-hidden="true" />
      </span>
    </button>
  );
}
