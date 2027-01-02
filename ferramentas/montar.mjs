// Monta o site (index.html e contagem.js) a partir do jogo em jogo/original.html.
// Uso: npm run montar                      remonta com o jogo que já está aqui
//      npm run montar -- caminho/novo.html  troca o jogo pela versão nova e remonta
import { createHash } from 'node:crypto';
import { copyFileSync, readFileSync, writeFileSync } from 'node:fs';
import { dirname, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';
import { build } from 'esbuild';

const raiz = resolve(dirname(fileURLToPath(import.meta.url)), '..');
const aqui = p => resolve(raiz, p);
const parar = m => { console.error('Parei: ' + m); process.exit(1); };

const novo = process.argv[2];
const fonte = readFileSync(novo ? resolve(novo) : aqui('jogo/original.html'), 'utf8');

// Confere que o jogo novo ainda tem os pontos em que a contagem se encaixa.
for (const [nome, re] of [
  ['início da luta (G.newMatch)', /\bnewMatch\s*\(\s*\)\s*\{/],
  ['fim da luta (G.finish)', /\bfinish\s*\(\s*\)\s*\{/],
  ['níveis (LEVELS)', /const LEVELS\s*=/],
  ['telas (UI.go)', /UI\.go\(/],
]) if (!re.test(fonte)) parar(`não achei ${nome} nesta versão do jogo. A contagem precisa ser ajustada em ferramentas/ganchos.js.`);
if (/\bconst Net\s*=/.test(fonte) && !/\n  start\s*\(\s*\)\s*\{/.test(fonte)) parar('não achei o início da luta online (Net.start). Ajuste ferramentas/ganchos.js.');
const partida = fonte.lastIndexOf('\nboot();');
if (partida < 0) parar('não achei a linha boot(); que liga o jogo.');

const dsn = readFileSync(aqui('sentry-dsn.txt'), 'utf8').trim();
if (dsn && !/^https:\/\/[0-9a-f]+@[a-z0-9.-]+\/\d+$/i.test(dsn)) parar('o endereço em sentry-dsn.txt não parece um DSN do Sentry.');
const versao = createHash('sha256').update(fonte).digest('hex').slice(0, 8);

await build({ entryPoints: [aqui('ferramentas/contagem.js')], outfile: aqui('contagem.js'), bundle: true, minify: true, format: 'iife', target: 'es2020', legalComments: 'eof', define: { __SENTRY_DEBUG__: 'false', __SENTRY_TRACING__: 'false' }, logLevel: 'error' });
const versaoContagem = createHash('sha256').update(readFileSync(aqui('contagem.js'))).digest('hex').slice(0, 8);

const cabeca = `<meta name="description" content="Jogo de luta de humor para o celular, com dois personagens inventados brigando de camisa de linho.">
<link rel="icon" href="data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 32 32'%3E%3Crect width='32' height='32' rx='8' fill='%232a1233'/%3E%3Ccircle cx='16' cy='16' r='9' fill='%23ffc93c'/%3E%3C/svg%3E">
<meta name="versao-do-jogo" content="enzo-vs-vicenzo@${versao}">
${dsn ? `<meta name="sentry-dsn" content="${dsn}">
<script src="contagem.js?v=${versaoContagem}" async></script>
` : ''}<style>#nota{position:absolute;left:0;right:0;bottom:max(6px,env(safe-area-inset-bottom));margin:0;padding:0 12px;text-align:center;font:700 13px/1.2 "Barlow Condensed",system-ui,sans-serif;color:#2a1233;pointer-events:none}#nota[hidden]{display:none}@media (orientation:landscape){#nota{color:#fff6e4}}</style>
`;
const nota = dsn ? '<p id="nota">As partidas são contadas de forma anônima.</p>\n' : '';

let html = fonte.slice(0, partida) + '\n' + readFileSync(aqui('ferramentas/ganchos.js'), 'utf8').trimEnd() + fonte.slice(partida);
html = html.replace(/<meta name="claude:[^>]*>\n?/g, '');
const semCabeca = html;
html = html.replace('</head>', () => cabeca + '</head>');
if (html === semCabeca) parar('não achei </head> no jogo.');
const abre = html.indexOf('<script>\n{');
if (nota && abre < 0) parar('não achei onde começa o código do jogo.');
if (nota) html = html.slice(0, abre) + nota + html.slice(abre);

writeFileSync(aqui('index.html'), html);
if (novo) copyFileSync(resolve(novo), aqui('jogo/original.html'));
console.log(`Site montado. Versão ${versao}. Contagem: ${dsn ? 'ligada' : 'desligada, falta o endereço do Sentry em sentry-dsn.txt'}.`);
