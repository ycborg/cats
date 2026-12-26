<p align="center">
  <a href="https://ycborg.github.io/cats/">
    <img src="docs/banner.png" alt="CATS — Otimizador ético de currículos para filtros ATS" width="100%" />
  </a>
</p>

<p align="center">
  <a href="https://ycborg.github.io/cats/"><strong>Acessar o CATS →</strong></a>
</p>

# CATS — Otimizador Ético de Currículos para ATS

O CATS analisa a compatibilidade do seu currículo com uma vaga, do jeito que os filtros ATS (Gupy, Workday, Greenhouse, Taleo) fazem. Ele mostra o que está forte, o que falta e gera uma versão do currículo no formato que esses sistemas leem melhor.

> O CATS aprimora a semântica e a clareza das suas qualificações reais, mas **nunca** inventa competências, cargos ou experiências que você não possui.

## O que ele faz

- **Score composto**, com cinco critérios: palavras-chave, título do cargo, anos de experiência, formação e legibilidade ATS. Critérios que a vaga não exige saem da conta.
- **Palavras-chave de 15 áreas** (TI, finanças, RH, jurídico, saúde, engenharia, educação, design e outras), com sinônimos e detecção de erros de digitação.
- **Currículo reestruturado** no formato vertical aceito por ATS, editável e exportável em PDF, Word (.docx) ou texto.
- **Importação de arquivo:** carregue o currículo em PDF, DOCX (Word) ou TXT, pelo botão ou arrastando o arquivo, sem precisar copiar e colar. Layouts em duas colunas são detectados e sinalizados.
- **Modo claro e escuro:** segue o tema do sistema, com um interruptor no canto da tela para trocar.
- **100% no navegador:** seu currículo, colado ou importado, nunca é enviado a servidores, APIs ou inteligência artificial.

## Rodando localmente

```bash
npm install
npm run dev
```

Para gerar a versão de produção (pasta `dist/`):

```bash
npm run build
```

Para rodar os testes do motor de análise ([guia](tests/README.md)):

```bash
npm test
```

## Estrutura

| Pasta | Conteúdo |
|---|---|
| `src/components/` | Interface (cards, abas, menu de exemplos, ilustrações) |
| `src/utils/` | Motor de análise: palavras-chave, título, experiência, formação, legibilidade |
| `src/data/` | Dicionário de competências por área e palavras de cargo ([guia de edição](src/data/README.md)) |
| `src/types/` | Tipagens TypeScript |
| `tests/` | Testes automáticos e o cadastro de casos do filtro |

O deploy no GitHub Pages é automático a cada push na branch `main` (`.github/workflows/deploy.yml`) e só acontece se todos os testes passarem.

## Sugestões e bugs

Sugestões são muito bem-vindas! Abra uma [Issue](../../issues) descrevendo a ideia ou o problema.

## Licença

[PolyForm Noncommercial 1.0.0](LICENSE.md). Em resumo (vale o texto da licença):

- Pode usar, estudar, modificar e compartilhar, desde que **sem fins comerciais**.
- Quem compartilhar uma cópia ou versão modificada precisa manter a licença e o aviso de autoria.
- O nome "CATS", o logo, a assinatura "ycborg" e as ilustrações (gatos, novelos, patinhas e arranhões) identificam este projeto e não fazem parte da licença: versões derivadas devem usar outro nome e outra identidade visual, e não podem se apresentar como o projeto original.
