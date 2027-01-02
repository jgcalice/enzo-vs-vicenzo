# Ponte da luta online

Liga dois celulares que abriram o mesmo link do Enzo vs Vicenzo e repassa os comandos de um para o outro. Não guarda nada da luta. Só guarda, por 15 minutos, a chave de quem está em cada lugar, para quem caiu conseguir voltar.

## Pôr no ar

[![Deploy to Cloudflare](https://deploy.workers.cloudflare.com/button)](https://deploy.workers.cloudflare.com/?url=https://github.com/jgcalice/enzo-vs-vicenzo/tree/main/ponte)

1. Toque no botão e entre na sua conta da Cloudflare (o plano grátis serve).
2. Conecte o GitHub quando ela pedir e confirme. Não mude nenhum nome.
3. No fim aparece um endereço que termina em `.workers.dev`. É ele que entra no jogo.

No jogo, o endereço vai em `data-ponte`, na primeira linha do `index.html`, começando com `wss://`. Com `data-ponte` vazio, o botão "Lutar com um amigo" não aparece.

Só os sites listados em `SITES`, no `wrangler.jsonc`, podem usar a ponte.
