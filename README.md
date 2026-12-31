# Enzo vs Vicenzo

Jogo de luta de humor para o celular. Enzo e Vicenzo são personagens inventados, uma piada com um tipo de pessoa, e não retratam ninguém de verdade.

## Endereço

Depois de publicado: https://jgcalice.github.io/enzo-vs-vicenzo/

## O que tem aqui

- `index.html` e `contagem.js`: o site pronto. São gerados, não edite à mão.
- `jogo/original.html`: o jogo, como ele foi feito.
- `sentry-dsn.txt`: o endereço do projeto no Sentry. Vazio, o jogo funciona e nada é contado.
- `ferramentas/`: monta o site e encaixa a contagem no jogo.

## Colocar uma versão nova do jogo no ar

```
npm ci
npm run montar -- caminho/do/jogo-novo.html
```

Depois é só gravar as mudanças na `main`. A montagem para, sem mexer no site, se a versão nova tirar algum ponto de que a contagem depende.

## O que é contado

Só com o Sentry ligado, e sempre com um número sorteado que fica no navegador. Sem nome, sem e-mail, sem endereço IP e sem gravação de tela.

| Medida | Quando | Detalhes |
| --- | --- | --- |
| `jogo_aberto` | a página abriu | |
| `luta_iniciada` | a luta começou | modo, lutador, nível |
| `luta_terminada` | a luta acabou | modo, lutador, nível, vencedor, quem venceu |

Se o Sentry estiver bloqueado ou fora do ar, o jogo continua igual.
