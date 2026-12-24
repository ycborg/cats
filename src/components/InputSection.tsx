import type { LucideIcon } from 'lucide-react';
import { Briefcase, Check, Eraser, LoaderCircle, ScanSearch, UserRound } from 'lucide-react';
import type { CSSProperties, DragEvent, FocusEvent, ReactNode, RefObject } from 'react';
import { useLayoutEffect, useRef, useState } from 'react';
import { countWords } from '../utils/textProcessing';
import type { SampleId } from '../utils/sampleData';
import { buttonStyles } from './buttonStyles';
import type { ImportedResume } from '../utils/fileImport';
import { ResumeImportButton, useResumeImport } from './ResumeImport';
import { SampleMenu } from './SampleMenu';

const MIN_CHARS = 40;

/**
 * Coluna fixa (desktop): os dois campos dividem a altura. O campo em uso cresce para esta fração
 * e o outro encolhe; sem nenhum em uso, ficam meio a meio.
 */
const FOCUSED_SHARE = 0.65;

type FieldId = 'job' | 'resume';

interface TextFieldProps {
  id: string;
  label: string;
  description: string;
  placeholder: string;
  icon: LucideIcon;
  value: string;
  highlight: boolean;
  /** Modo coluna fixa: o campo preenche o espaço recebido em vez de ter altura própria. */
  fitted: boolean;
  /** Uma coluna (celular/tablet): o campo cresce com o texto, sem rolagem interna. */
  autoGrow: boolean;
  style?: CSSProperties;
  /** Ação exibida no centro do campo enquanto ele está vazio (ex.: botão "Importar"). */
  emptyAction?: ReactNode;
  /** Quando definido, o card aceita arrastar e soltar um arquivo. */
  onFileDrop?: (files: File[]) => void;
  /** O foco entrou no card (campo ou botões dele) ou saiu de vez. */
  onActiveChange?: (active: boolean) => void;
  onChange: (value: string) => void;
}

/** Altura mínima do campo que cresce com o texto (layout de uma coluna). */
const AUTO_GROW_MIN_HEIGHT = 180;

/**
 * Em uma coluna (celular e tablet), o campo cresce com o conteúdo e não tem rolagem interna: no
 * toque, o dedo sempre rola a página, nunca fica "preso" dentro do campo. Em duas colunas o campo
 * mantém altura fixa e barra de rolagem, mesmo em telas baixas sem a coluna fixa.
 */
function useAutoGrow(ref: RefObject<HTMLTextAreaElement | null>, value: string, enabled: boolean) {
  useLayoutEffect(() => {
    const element = ref.current;
    if (!element) return;
    if (!enabled) {
      element.style.height = '';
      return;
    }
    const fit = () => {
      element.style.height = 'auto';
      element.style.height = `${Math.max(AUTO_GROW_MIN_HEIGHT, element.scrollHeight + 2)}px`;
    };
    fit();
    // A largura muda ao girar o celular, e com ela a quebra de linhas.
    window.addEventListener('resize', fit);
    return () => window.removeEventListener('resize', fit);
  }, [ref, value, enabled]);
}

function TextField({
  id,
  label,
  description,
  placeholder,
  icon: Icon,
  value,
  highlight,
  fitted,
  autoGrow,
  style,
  emptyAction,
  onFileDrop,
  onActiveChange,
  onChange,
}: TextFieldProps) {
  const chars = value.length;
  const words = countWords(value);
  const textareaRef = useRef<HTMLTextAreaElement>(null);
  const [dragActive, setDragActive] = useState(false);
  const showEmptyAction = Boolean(emptyAction) && !value;
  useAutoGrow(textareaRef, value, autoGrow && !fitted);

  const isFileDrag = (event: DragEvent) => Array.from(event.dataTransfer.types).includes('Files');
  const dropHandlers = onFileDrop
    ? {
        onDragOver: (event: DragEvent<HTMLDivElement>) => {
          if (!isFileDrag(event)) return;
          event.preventDefault();
          setDragActive(true);
        },
        onDragLeave: (event: DragEvent<HTMLDivElement>) => {
          // Ignora a saída para elementos filhos; só desliga ao sair do card.
          if (!event.currentTarget.contains(event.relatedTarget as Node | null)) setDragActive(false);
        },
        onDrop: (event: DragEvent<HTMLDivElement>) => {
          if (!isFileDrag(event)) return;
          event.preventDefault();
          setDragActive(false);
          const files = Array.from(event.dataTransfer.files);
          if (files.length > 0) onFileDrop(files);
        },
      }
    : {};

  return (
    <div
      style={style}
      {...dropHandlers}
      onFocus={() => onActiveChange?.(true)}
      onBlur={(event: FocusEvent<HTMLDivElement>) => {
        // Foco indo para outro elemento do mesmo card (ex.: botão Importar) não conta como saída.
        if (!event.currentTarget.contains(event.relatedTarget as Node | null)) onActiveChange?.(false);
      }}
      className={`relative rounded-2xl border border-line bg-surface p-5 shadow-[0_1px_2px_rgba(15,20,30,0.04)] ${
        fitted
          ? 'flex min-h-[150px] flex-col transition-[flex-grow] duration-300 ease-out motion-reduce:transition-none short:p-4'
          : ''
      }`}
    >
      {dragActive && (
        <div className="pointer-events-none absolute inset-0 z-10 flex items-center justify-center rounded-2xl border-2 border-dashed border-ink/40 bg-surface/90 text-sm font-medium text-ink">
          Solte o arquivo para importar (PDF, DOCX ou TXT)
        </div>
      )}
      <div className="flex flex-wrap items-center justify-between gap-x-3 gap-y-2">
        <label htmlFor={id} className="flex items-center gap-2 text-sm font-semibold text-ink">
          <Icon className="size-4" aria-hidden="true" />
          {label}
        </label>
        <span className="text-xs text-muted tabular-nums" aria-live="polite">
          {chars.toLocaleString('pt-BR')} caracteres · {words.toLocaleString('pt-BR')} palavras
        </span>
      </div>
      {/* Em telas baixas com a coluna fixa, a explicação some da tela (continua para leitores de tela). */}
      <p id={`${id}-hint`} className={`mt-1 text-xs text-muted ${fitted ? 'short:sr-only' : ''}`}>
        {description}
      </p>
      {/*
        Fonte de 16px no celular: abaixo disso o Safari do iPhone dá zoom automático ao tocar no
        campo e a página fica ampliada, com rolagem horizontal.
      */}
      <div className={`relative mt-3 ${fitted ? 'flex min-h-0 flex-1 flex-col' : ''}`}>
        <textarea
          ref={textareaRef}
          id={id}
          value={value}
          onChange={(event) => onChange(event.target.value)}
          // Com a ação central visível, o texto de exemplo vira legenda abaixo dela (evita sobreposição).
          placeholder={showEmptyAction ? undefined : placeholder}
          aria-describedby={`${id}-hint`}
          spellCheck={false}
          className={`block w-full rounded-xl border border-line bg-canvas px-4 py-3 text-base leading-relaxed text-body transition-colors duration-200 placeholder:text-muted hover:border-line-strong focus:border-ink focus:bg-surface focus:ring-4 focus:ring-ink/10 focus:outline-none sm:text-sm ${
            fitted ? 'min-h-0 flex-1 resize-none' : autoGrow ? 'resize-none overflow-hidden' : 'h-[260px] resize-y'
          } ${highlight ? 'animate-field-flash' : ''}`}
        />
        {/*
          Ação no centro do campo, só enquanto ele está vazio (ex.: "Importar"), com o texto de exemplo
          como legenda logo abaixo. A camada não captura cliques: clicar fora do botão continua
          focando o campo para digitar ou colar.
        */}
        {showEmptyAction && (
          <div className="pointer-events-none absolute inset-0 flex flex-col items-center justify-center gap-0.5 px-4 text-center">
            <div className="pointer-events-auto">{emptyAction}</div>
            <p className="text-xs text-muted">{placeholder}</p>
          </div>
        )}
      </div>
    </div>
  );
}

interface InputSectionProps {
  jobText: string;
  resumeText: string;
  isAnalyzing: boolean;
  /** Feedback temporário após carregar o exemplo. */
  sampleLoaded: boolean;
  /** Feedback temporário após a análise concluir. */
  analysisDone: boolean;
  /** Coluna fixa com a altura da tela: campos dividem o espaço e se redimensionam juntos. */
  fitted: boolean;
  /** Uma coluna: campos crescem com o texto. Duas colunas: campos com barra de rolagem. */
  autoGrow: boolean;
  onJobChange: (value: string) => void;
  onResumeChange: (value: string) => void;
  /** Arquivo lido na importação (o layout dele entra na análise de legibilidade). */
  onResumeImported: (imported: ImportedResume) => void;
  onLoadSample: (id: SampleId) => void;
  onClear: () => void;
  onAnalyze: () => void;
  /** O texto mudou depois da última análise: o resultado na tela é de uma versão antiga. */
  stale: boolean;
}

export function InputSection({
  jobText,
  resumeText,
  isAnalyzing,
  sampleLoaded,
  analysisDone,
  fitted,
  autoGrow,
  onJobChange,
  onResumeChange,
  onResumeImported,
  onLoadSample,
  onClear,
  onAnalyze,
  stale,
}: InputSectionProps) {
  const [activeField, setActiveField] = useState<FieldId | null>(null);
  const jobShare = activeField === 'job' ? FOCUSED_SHARE : activeField === 'resume' ? 1 - FOCUSED_SHARE : 0.5;
  // Saída do foco só limpa se ainda for o campo ativo (ao trocar de campo, o outro já assumiu).
  const trackActive = (field: FieldId) => (active: boolean) =>
    setActiveField((current) => (active ? field : current === field ? null : current));
  const { importing, importFile } = useResumeImport(resumeText, onResumeChange, onResumeImported);

  const isReady = jobText.trim().length >= MIN_CHARS && resumeText.trim().length >= MIN_CHARS;
  const hasContent = jobText.length > 0 || resumeText.length > 0;

  const AnalyzeIcon = isAnalyzing ? LoaderCircle : analysisDone ? Check : ScanSearch;
  const analyzeLabel = isAnalyzing ? 'Analisando…' : analysisDone ? 'Análise concluída' : 'Analisar compatibilidade';

  return (
    <section aria-labelledby="inputs-title" className={`flex flex-col ${fitted ? 'h-full gap-4' : 'gap-5'}`}>
      <div className="flex shrink-0 flex-wrap items-end justify-between gap-3">
        <div>
          <p className="text-xs font-semibold tracking-widest text-muted uppercase">Etapa 1</p>
          <h2 id="inputs-title" className="text-xl font-semibold text-ink">
            Vaga e currículo
          </h2>
        </div>
        <SampleMenu disabled={isAnalyzing} loaded={sampleLoaded} onSelect={onLoadSample} />
      </div>

      <div className={fitted ? 'flex min-h-0 flex-1 flex-col gap-4' : 'flex flex-col gap-5'}>
        <TextField
          id="job-description"
          label="Descrição da Vaga"
          description="Cole requisitos, responsabilidades e qualificações exatamente como aparecem no anúncio."
          placeholder="Ex.: Desenvolvedor(a) Front-end Pleno — Requisitos: React, TypeScript, testes unitários..."
          icon={Briefcase}
          value={jobText}
          highlight={sampleLoaded}
          fitted={fitted}
          autoGrow={autoGrow}
          style={fitted ? { flex: `${jobShare} 1 0px` } : undefined}
          onActiveChange={trackActive('job')}
          onChange={onJobChange}
        />

        <TextField
          id="current-resume"
          label="Currículo Atual"
          description="Importe o arquivo (PDF, DOCX ou TXT), arraste-o até aqui ou cole o texto. Títulos como Resumo, Experiência e Formação ajudam na reestruturação."
          placeholder="ou cole o texto do currículo aqui"
          icon={UserRound}
          value={resumeText}
          highlight={sampleLoaded}
          fitted={fitted}
          autoGrow={autoGrow}
          style={fitted ? { flex: `${1 - jobShare} 1 0px` } : undefined}
          onActiveChange={trackActive('resume')}
          emptyAction={<ResumeImportButton importing={importing} onFile={importFile} />}
          onFileDrop={([first, ...others]) => importFile(first!, others.length)}
          onChange={onResumeChange}
        />
      </div>

      <div className="flex shrink-0 flex-col-reverse gap-3 sm:flex-row sm:items-center sm:justify-between">
        <button type="button" onClick={onClear} disabled={!hasContent || isAnalyzing} className={buttonStyles.ghost}>
          <Eraser className="size-4" aria-hidden="true" />
          Limpar campos
        </button>
        <button
          type="button"
          onClick={onAnalyze}
          disabled={!isReady || isAnalyzing}
          aria-busy={isAnalyzing}
          className={`${buttonStyles.primary} min-w-[236px] ${isAnalyzing ? 'opacity-90!' : ''} ${
            analysisDone ? buttonStyles.success : ''
          }`}
        >
          <AnalyzeIcon className={`size-4 ${isAnalyzing ? 'animate-spin' : ''}`} aria-hidden="true" />
          {analyzeLabel}
        </button>
      </div>
      {isReady && stale && !isAnalyzing && (
        <p className="-mt-2 shrink-0 text-right text-xs text-muted">O texto mudou desde a análise.</p>
      )}
      {!isReady && (
        <p className="-mt-2 shrink-0 text-right text-xs text-muted">
          Preencha os dois campos (mín. {MIN_CHARS} caracteres cada) para habilitar a análise.
        </p>
      )}
    </section>
  );
}
