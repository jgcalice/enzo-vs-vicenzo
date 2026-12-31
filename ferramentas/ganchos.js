// ---------- contagem anônima (colocada pelo ferramentas/montar.mjs) ----------
try {
  const fila = window.contagem = window.contagem || [];
  const avisa = (nome, dados) => { try { fila.push([nome, dados]); } catch (e) { } };
  const base = () => { const cpu = G.mode === 'cpu'; return { modo: cpu ? 'contra_computador' : G.mode === 'duo' ? 'dois_no_mesmo_ipad' : String(G.mode), lutador: cpu ? G.me : 'os_dois', nivel: cpu ? LEVELS[G.level].name : 'sem_nivel' }; };
  const comeca = G.newMatch, acaba = G.finish;
  G.newMatch = function (...a) { const r = comeca.apply(this, a); try { avisa('luta_iniciada', base()); } catch (e) { } return r; };
  G.finish = function (...a) { const r = acaba.apply(this, a); try { avisa('luta_terminada', { ...base(), vencedor: this.winner.id, quem_venceu: G.mode === 'cpu' ? (this.winner.side === 0 ? 'pessoa' : 'computador') : 'pessoa' }); } catch (e) { } return r; };
  const nota = document.getElementById('nota');
  if (nota) { const vai = UI.go; const mostra = () => { nota.hidden = UI.screen !== 'title'; }; UI.go = function (...a) { const r = vai.apply(this, a); mostra(); return r; }; mostra(); }
} catch (e) { }
