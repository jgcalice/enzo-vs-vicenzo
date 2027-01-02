// ---------- contagem anônima (colocada pelo ferramentas/montar.mjs) ----------
try {
  const fila = window.contagem = window.contagem || [];
  const avisa = (nome, dados) => { try { fila.push([nome, dados]); } catch (e) { } };
  // Na luta online os dois celulares rodam a mesma luta: só conta o de quem chamou.
  const rede = typeof Net === 'undefined' ? null : Net, conta = () => G.mode !== 'net' || !!rede && rede.role === 'h';
  const base = () => { const cpu = G.mode === 'cpu'; return { modo: cpu ? 'contra_computador' : G.mode === 'duo' ? 'dois_no_mesmo_ipad' : G.mode === 'net' ? 'online' : String(G.mode), lutador: cpu ? G.me : 'os_dois', nivel: cpu ? LEVELS[G.level].name : 'sem_nivel' }; };
  const comeca = G.newMatch, acaba = G.finish;
  G.newMatch = function (...a) { const r = comeca.apply(this, a); try { avisa('luta_iniciada', base()); } catch (e) { } return r; };
  G.finish = function (...a) { const r = acaba.apply(this, a); try { if (conta()) avisa('luta_terminada', { ...base(), vencedor: this.winner.id, quem_venceu: G.mode === 'cpu' ? (this.winner.side === 0 ? 'pessoa' : 'computador') : 'pessoa' }); } catch (e) { } return r; };
  if (rede) { const entra = rede.start; rede.start = function (...a) { const r = entra.apply(this, a); try { if (conta()) avisa('luta_iniciada', base()); } catch (e) { } return r; }; }
  const nota = document.getElementById('nota');
  if (nota) { const vai = UI.go; const mostra = () => { nota.hidden = UI.screen !== 'title'; }; UI.go = function (...a) { const r = vai.apply(this, a); mostra(); return r; }; mostra(); }
} catch (e) { }
