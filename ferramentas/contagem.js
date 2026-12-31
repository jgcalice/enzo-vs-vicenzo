// Contagem anônima com o Sentry. Se o Sentry não carregar ou estiver bloqueado, o jogo segue igual.
import {
  browserSessionIntegration, dedupeIntegration, eventFiltersIntegration,
  globalHandlersIntegration, init, linkedErrorsIntegration, metrics, setUser,
} from '@sentry/browser';

const lerMeta = nome => document.querySelector(`meta[name="${nome}"]`)?.content || '';

// Número sorteado e guardado só neste navegador. Não diz quem é a pessoa.
function visitante() {
  const novo = () => (crypto.randomUUID ? crypto.randomUUID() : Array.from(crypto.getRandomValues(new Uint8Array(16)), b => b.toString(16).padStart(2, '0')).join(''));
  try {
    let id = localStorage.getItem('rinha.visitante');
    if (!id) { id = novo(); localStorage.setItem('rinha.visitante', id); }
    return id;
  } catch { return novo(); }
}

function ligar() {
  const dsn = lerMeta('sentry-dsn');
  if (!dsn) return;
  setUser({ id: visitante() });            // antes do init, para a sessão já nascer com o número
  let erros = 0;
  init({
    dsn,
    release: lerMeta('versao-do-jogo') || undefined,
    environment: location.hostname.endsWith('.github.io') && !/[?&]teste\b/.test(location.search) ? 'site' : 'teste',   // abra com ?teste para não misturar testes com jogadores
    dataCollection: { userInfo: false, cookies: false, httpHeaders: false, urlQueryParams: false, stackFrameVariables: false },
    defaultIntegrations: false,             // sem gravação de tela, sem histórico de cliques, sem endereço de origem
    integrations: [
      eventFiltersIntegration(), globalHandlersIntegration(), linkedErrorsIntegration(), dedupeIntegration(),
      browserSessionIntegration({ lifecycle: 'page' }),
    ],
    beforeSend: evento => (++erros > 3 ? null : evento),   // no máximo 3 erros por visita, para não gastar a cota
  });
  const conta = ([nome, dados]) => { try { metrics.count(nome, 1, { attributes: dados || {} }); } catch { /* o jogo não para */ } };
  const fila = (window.contagem = window.contagem || []);
  const antes = fila.splice(0);
  fila.push = item => { conta(item); return 0; };
  conta(['jogo_aberto']);
  antes.forEach(conta);
}

try { ligar(); } catch { /* o jogo não para */ }
