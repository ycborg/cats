import { Target } from 'lucide-react';
import type { RefObject } from 'react';
import { useLayoutEffect } from 'react';
import type { AnalysisResult, MatchLevel } from '../types/ats';
import { MATCH_LEVEL_LABEL } from '../utils/atsAnalyzer';
import { SittingCat } from './CatIllustrations';
import { MatchDonut } from './MatchDonut';
import { SubScoreList } from './SubScoreList';

// A nota é composta (palavras-chave, cargo, experiência, formação e legibilidade), não só de termos.
const LEVEL_COPY: Record<MatchLevel, string> = {
  low: 'Ainda há bastante distância entre seu currículo e esta vaga. Veja os critérios e ajuste o que for verdade.',
  medium: 'Boa base. Alguns critérios da vaga ainda não estão bem cobertos no seu currículo.',
  strong: 'Seu currículo está bem alinhado a esta vaga nos critérios avaliados.',
};

const LEVEL_BADGE_CLASS: Record<Exclude<MatchLevel, 'strong'>, string> = {
  low: 'border-missing-border bg-missing-bg text-missing-text',
  medium: 'border-warn-border bg-warn-bg text-warn-text',
};

const UNRECOGNIZED_COPY = 'Não reconhecemos requisitos nesta vaga. Cole a descrição completa.';

function LevelBadge({ level, compact = false }: { level: MatchLevel; compact?: boolean }) {
  if (level === 'strong') {
    return (
      <span className="inline-flex items-end gap-2">
        <SittingCat className={compact ? 'h-7 w-6 text-ink' : 'h-11 w-9 text-ink'} />
        <span className="mb-0.5 rounded-full bg-ink px-3 py-1 text-xs font-semibold whitespace-nowrap text-on-ink">
          {MATCH_LEVEL_LABEL.strong}
        </span>
      </span>
    );
  }
  return (
    <span className={`inline-flex rounded-full border px-3 py-1 text-xs font-semibold whitespace-nowrap ${LEVEL_BADGE_CLASS[level]}`}>
      {MATCH_LEVEL_LABEL[level]}
    </span>
  );
}

const MINI_SIZE = 40;
const MINI_STROKE = 5;
const MINI_RADIUS = (MINI_SIZE - MINI_STROKE) / 2;
const MINI_CIRCUMFERENCE = 2 * Math.PI * MINI_RADIUS;

/** Donut estático da versão compacta (sem reanimar a cada rolagem). */
function MiniDonut({ score }: { score: number }) {
  const center = MINI_SIZE / 2;
  return (
    <svg width={MINI_SIZE} height={MINI_SIZE} viewBox={`0 0 ${MINI_SIZE} ${MINI_SIZE}`} className="shrink-0 -rotate-90" aria-hidden="true">
      <circle cx={center} cy={center} r={MINI_RADIUS} fill="none" stroke="var(--color-line)" strokeWidth={MINI_STROKE} />
      <circle
        cx={center}
        cy={center}
        r={MINI_RADIUS}
        fill="none"
        stroke="var(--color-ink)"
        strokeWidth={MINI_STROKE}
        strokeLinecap="round"
        strokeDasharray={MINI_CIRCUMFERENCE}
        strokeDashoffset={MINI_CIRCUMFERENCE * (1 - score / 100)}
        opacity={score === 0 ? 0 : 1}
      />
    </svg>
  );
}

/**
 * Abre ou fecha o card, sem meio-termo: basta o cabeçalho grudar no topo da tela (1px além do
 * `sentinel`) para ele fechar por inteiro, e voltar a esse ponto para abrir. Aqui só se marca o
 * estado em `root` (`data-score`) e as alturas medidas; a animação é toda em index.css (.score-*).
 * Deve ser chamado no componente que renderiza `root`: o efeito de um filho roda antes
 * de a ref do pai ser conectada.
 *
 * Com `enabled = false` (celular), o card fica sempre completo: só mede as alturas.
 */
export function useScrollCollapse(
  sentinelRef: RefObject<HTMLElement | null>,
  rootRef: RefObject<HTMLElement | null>,
  fullRef: RefObject<HTMLElement | null>,
  compactRef: RefObject<HTMLElement | null>,
  enabled = true,
) {
  useLayoutEffect(() => {
    const root = rootRef.current;
    const full = fullRef.current;
    const compact = compactRef.current;
    if (!root || !full || !compact) return;

    let collapsed: boolean | null = null;
    const update = () => {
      const sentinelTop = sentinelRef.current?.getBoundingClientRect().top ?? 0;
      // Meio pixel de folga: com zoom, a posição no topo pode vir como -0,2.
      const next = enabled && sentinelTop < -0.5;
      if (next === collapsed) return;
      // A primeira marcação só posiciona; as seguintes animam.
      root.toggleAttribute('data-score-animate', collapsed !== null);
      collapsed = next;
      root.dataset.score = next ? 'closed' : 'open';
      // Só a camada visível fica acessível/clicável.
      full.inert = next;
      compact.inert = !next;
    };

    const measure = () => {
      // Altura mudou (janela, "Como calculamos"): acompanha na hora, sem animar.
      root.removeAttribute('data-score-animate');
      root.style.setProperty('--full-h', `${full.offsetHeight}px`);
      root.style.setProperty('--compact-h', `${compact.offsetHeight}px`);
      update();
    };

    measure();
    const observer = new ResizeObserver(measure);
    observer.observe(full);
    observer.observe(compact);
    if (enabled) {
      window.addEventListener('scroll', update, { passive: true });
      window.addEventListener('resize', update);
    }
    return () => {
      observer.disconnect();
      window.removeEventListener('scroll', update);
      window.removeEventListener('resize', update);
    };
  }, [sentinelRef, rootRef, fullRef, compactRef, enabled]);
}

interface ScoreHeaderProps {
  result: AnalysisResult;
  /** Camadas medidas por `useScrollCollapse` (chamado no componente pai). */
  fullRef: RefObject<HTMLDivElement | null>;
  compactRef: RefObject<HTMLDivElement | null>;
}

export function ScoreHeader({ result, fullRef, compactRef }: ScoreHeaderProps) {
  const total = result.found.length + result.missing.length;

  return (
    // No desktop, `score-slot` ocupa só a altura compacta; o que sobra do card aberto aparece por cima
    // do espaço reservado abaixo do cabeçalho (.score-spacer).
    <div className="score-slot animate-fade-up">
      <div className="score-window">
        <div className="score-shell rounded-2xl border border-line bg-surface">
          {/* Camada completa. */}
          <section ref={fullRef} className="score-full absolute inset-x-0 top-0 p-5 sm:p-6">
            <h3 className="mb-4 flex items-center gap-2 text-base font-semibold text-ink">
              <Target className="size-4" aria-hidden="true" />
              Match Score
            </h3>
            {result.jobRecognized ? (
              <>
                <div className="flex flex-col items-center gap-6 sm:flex-row sm:items-center">
                  <MatchDonut score={result.score} level={result.level} />
                  <div className="flex-1 text-center sm:text-left">
                    <LevelBadge level={result.level} />
                    <p className="mt-3 text-sm leading-relaxed text-body">{LEVEL_COPY[result.level]}</p>
                    <p className="mt-2 text-xs text-muted">
                      Nota composta: palavras-chave, cargo, experiência, formação e legibilidade.{' '}
                      <strong className="font-semibold text-ink tabular-nums">{result.found.length}</strong> de{' '}
                      <strong className="font-semibold text-ink tabular-nums">{total}</strong> termos-chave encontrados.
                    </p>
                  </div>
                </div>
                <SubScoreList subScores={result.subScores} />
              </>
            ) : (
              <p role="status" className="rounded-xl bg-canvas px-4 py-5 text-center text-sm leading-relaxed text-body">
                {UNRECOGNIZED_COPY}
              </p>
            )}
          </section>

          {/* Camada compacta. */}
          <div
            ref={compactRef}
            className="score-compact absolute inset-x-0 top-0 flex items-center gap-3 px-4 py-2.5"
            aria-label={result.jobRecognized ? `Match Score: ${result.score}%, ${MATCH_LEVEL_LABEL[result.level]}` : UNRECOGNIZED_COPY}
          >
            {result.jobRecognized ? (
              <>
                <MiniDonut score={result.score} />
                <div className="min-w-0">
                  <p className="flex items-baseline gap-2">
                    <span className="text-xl font-bold tracking-tight text-ink tabular-nums">{result.score}%</span>
                    <span className="truncate text-sm font-medium text-body">{MATCH_LEVEL_LABEL[result.level]}</span>
                  </p>
                  <p className="text-xs text-muted tabular-nums">
                    {result.found.length} de {total} termos-chave encontrados
                  </p>
                </div>
                <span className="ml-auto hidden 2xl:inline-flex">
                  <LevelBadge level={result.level} compact />
                </span>
              </>
            ) : (
              <p className="truncate py-1.5 text-sm font-medium text-body">Vaga não reconhecida.</p>
            )}
          </div>
        </div>
        {/* Borda de baixo do card, com os cantos: acompanha o corte da janela. */}
        <div className="score-edge" aria-hidden="true" />
      </div>
    </div>
  );
}
