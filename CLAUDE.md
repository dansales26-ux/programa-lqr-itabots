# CLAUDE.md — Programa LQR Itabots

Contexto para o Claude Code continuar este projeto. Idioma do projeto e das respostas: **português do Brasil**. O usuário é técnico das equipes de robótica Itabots (Itabots, High Class, Itabots Kids, Itabotinhos), categoria High do TBR 2026, robô LEGO SPIKE Prime programado em **blocos de palavras** (SPIKE App 3).

## O que é este repositório
Site estático (GitHub Pages) que ensina e acompanha a implementação de controle **LQR** no robô:
- **1 · Entender:** teoria (convencional × PID × LQR) e vídeo MP4 narrado (`video/lqr-itabots.mp4`, voz ElevenLabs "Luca").
- **2 · Trilha de implementação:** 11 fases (0–10), cada uma com blocos desenhados, testes, critério e formulário de resultado.
- **3 · Coeficientes:** valores por equipe, bloco de ajustes, calculadora LQR (Riccati discreta) e guia “como obter cada valor”.
- **4 · Central de comando:** técnico publica diretrizes, versões de código e valores padrão; vê progresso e resultados.

Endereço: https://dansales26-ux.github.io/programa-lqr-itabots/

## Arquivos
| Arquivo | Papel |
|---|---|
| `index.html` | Estrutura, CSS, roteiro Python (`<script type="text/plain" id="pyCode">`) |
| `app.js` | Tudo da página: blocos SPIKE renderizados (objeto `B`), fases (array `F`), calculadora, animação antiga (canvas escondido), player do MP4, Central, login |
| `fb.js` | Módulo Firebase (Auth + Firestore). Expõe `window.FB` com `db.doc/collection`, `onUser`, `google`, `entrar`, `criar`, `esqueci`, `sair`, `ehTecnico` |
| `firebase-config.js` | Config do projeto Firebase + `window.TECNICOS` (e-mails de técnico) |
| `firestore.rules` | Regras publicadas no Firebase (manter igual ao que está publicado) |
| `seed.js` | Dados iniciais carregados pelo botão “Carregar dados iniciais” na Central |
| `video/` | MP4 final e poster |

## Firebase
- Projeto: `programa-lqr-itabots` (conta dan.sales26@gmail.com). Firestore em `southamerica-east1`.
- Login: Google + e-mail/senha.
- Coleções: `config/ganhos`, `diretrizes`, `codigos`, `equipes/{equipeId}`, `resultados`, `admins/{email}`.
- Técnico = e-mail verificado na lista de `firestore.rules` (`dan.sales26@gmail.com`) **ou** documento em `admins/{email}`. Para novo técnico: adicionar o e-mail em `firestore.rules` **e** em `window.TECNICOS` (`firebase-config.js`), depois publicar as regras: `firebase deploy --only firestore:rules --project programa-lqr-itabots`.
- Resultados: só logados leem; cada aluno cria os seus (`autor == uid`); técnico apaga qualquer um.

## Pendências conhecidas
1. Ligar o GitHub Pages (Settings → Pages → branch `main`, `/ (root)`) se ainda não estiver.
2. Autorizar `dansales26-ux.github.io` em Firebase → Authentication → Domínios autorizados.
3. Primeiro acesso do técnico: entrar com Google e clicar em “Carregar dados iniciais” na Central.
4. Fases 9 (LQR na linha, sensor de cor) e 10 (Python) **não foram testadas no robô**. O código Python foi escrito para a API do SPIKE App 3 sem hub real.
5. Fase 9 precisa de uma porta livre para o sensor de cor (hoje: motores A, B, C, E, F; sensor de distância D).

## Valores e resultados reais do robô de desenvolvimento
- Motores de movimento A (esquerda) + E (direita); `SINAL = 1`; `CM_ROT = 17.5`.
- Ganhos em uso: `K_Y = 6.9`, `K_TH = 3.0`, `K_I = 0`, `V_MIN = 20`, `RAMPA = 8`, `U_MAX = 25` (bitola 14 cm e 1000 °/s são estimativas, não medidas).
- Período do loop medido: 13,3 ms (50%) e 13,7 ms (100%).
- 10 largadas de 140 cm (madeira): mover comum maior desvio 5,5 cm × LQR 1,0 cm; dispersão −79%.
- Gyro turn absoluto validado no quadrado (ERRO −90…−92 nas 4 curvas). Bug histórico: segunda pilha “quando o programa iniciar” fazia o loop rodar a mais.

## Convenções
- Textos para alunos: frases curtas, nomes de blocos exatamente como no app em português (“altera … para”, “o valor absoluto ▾ de”, “o seno ▾ de”, “D ▾ distância em cm”).
- Blocos que mudam em relação ao LQR reto: classe `chg` (contorno vermelho); blocos a apagar: classe `del`.
- Ao adicionar fase no meio do array `F`, os índices de `fase` gravados em `resultados` e `codigos` mudam: migre os documentos existentes.
- Depois de editar `app.js`, conferir sintaxe: `node -e "new Function(require('fs').readFileSync('app.js','utf8'))"`.
- Existe uma cópia antiga do site como artefato no claude.ai (sem Firebase); o oficial é este repositório.
