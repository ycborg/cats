// Aplica o tema antes da primeira pintura, para não piscar branco no modo escuro. É um arquivo à
// parte porque a CSP do site não permite script inline. Mesma regra e mesma chave de
// src/utils/theme.ts: vale a escolha salva; sem escolha, a preferência do sistema.
(function () {
  var saved = null;
  try {
    saved = window.localStorage.getItem('cats:tema');
  } catch {
    // Armazenamento bloqueado: segue a preferência do sistema.
  }
  var systemDark = window.matchMedia('(prefers-color-scheme: dark)').matches;
  var theme = saved === 'dark' || saved === 'light' ? saved : systemDark ? 'dark' : 'light';
  document.documentElement.dataset.theme = theme;
})();
