# Programa LQR Itabots

Site de implementação do controle LQR no LEGO SPIKE Prime para as equipes Itabots, High Class, Itabots Kids e Itabotinhos (TBR 2026, categoria High).

- **Sem login:** qualquer pessoa vê o vídeo, a teoria, a trilha, os blocos, a calculadora, as diretrizes e os códigos.
- **Com login (Google ou e-mail e senha):** o aluno registra resultados e salva os valores da equipe.
- **Técnico:** publica diretrizes, versões de código e valores padrão, e acompanha todas as equipes na Central de comando.

O site fica no **GitHub Pages** (gratuito). O login e o banco de dados ficam no **Firebase**, projeto `programa-lqr-itabots` (plano gratuito Spark, suficiente para as 4 equipes).

---

## Configuração

**Já feito pelo Claude** no projeto Firebase `programa-lqr-itabots`:
- app da Web registrado e configuração colada em `firebase-config.js`;
- banco Firestore criado (São Paulo) com as regras de `firestore.rules`;
- login com Google e com e-mail/senha ativados.

**Falta fazer (cerca de 5 minutos):**

### 1. Autorizar o endereço do site no login
Firebase → **Authentication → Configurações → Domínios autorizados → Adicionar domínio** → `dansales26-ux.github.io`

### 2. Técnico
O e-mail `dan.sales26@gmail.com` já está cadastrado como técnico (em `firestore.rules` e em `firebase-config.js`). Para **outro técnico**, uma das duas opções:
- **Pelo console:** Firebase → Firestore Database → Dados → **+ Iniciar coleção** → ID `admins` → **Próxima** → em “ID do documento” apague o automático e escreva o e-mail Google do técnico → Campo `ativo`, Tipo `boolean`, Valor `true` → **Salvar**.
- **Ou peça ao Claude** para acrescentar o e-mail na lista das regras e do site.

### 3. Ligar o GitHub Pages
No repositório: **Settings → Pages** → Source: `Deploy from a branch` · Branch: `main` · pasta `/ (root)` → **Save**.
Em 1 ou 2 minutos o site fica em <https://dansales26-ux.github.io/programa-lqr-itabots/>.

### 4. Primeiro acesso do técnico
1. Abra o site → **Entrar → Entrar com Google** com o e-mail do passo 2. No topo deve aparecer **“Técnico · …”**.
2. **4 · Central de comando → Carregar dados iniciais** (valores padrão, os 3 códigos aprovados e a primeira diretriz).
3. Envie o endereço do site para os alunos.

## Para os alunos
1. Abra o site e escolha a sua equipe no topo.
2. Clique em **Entrar** (Google, ou crie uma conta com e-mail e senha).
3. Siga a **Trilha de implementação** e registre cada teste no formulário da fase.

## Atualizar o site
Para mudar o conteúdo, substitua os arquivos no repositório (Add file → Upload files) ou edite pelo lápis ✏️. O GitHub Pages publica sozinho em 1 ou 2 minutos. Os dados (resultados, diretrizes, códigos) ficam no Firebase e não se perdem ao atualizar os arquivos.

## Arquivos
| Arquivo | O que é |
|---|---|
| `index.html` | Página e visual |
| `app.js` | Trilha, vídeo animado, calculadora, Central de comando |
| `fb.js` | Conexão com o Firebase (login e banco) |
| `firebase-config.js` | Configuração do projeto Firebase (já preenchida) |
| `firestore.rules` | Regras de segurança do banco (já publicadas no Firebase) |
| `seed.js` | Dados iniciais do botão “Carregar dados iniciais” |
| `img/` | Logos das equipes |

## Problemas comuns
| O que aparece | O que fazer |
|---|---|
| “Este endereço ainda não está autorizado” ao entrar | Falta o passo 1. |
| Técnico entra mas aparece “Aluno” | Entrou com e-mail/senha em vez do Google, ou o e-mail não está na lista de técnicos (passo 2). |
| “Banco de dados não configurado” | O arquivo `firebase-config.js` foi apagado ou voltou para `null`. |
| Narração do vídeo não aparece | O navegador não tem voz em português; as legendas continuam funcionando. |
