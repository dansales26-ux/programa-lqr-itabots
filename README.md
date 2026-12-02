# Programa LQR Itabots

Site de implementação do controle LQR no LEGO SPIKE Prime para as equipes Itabots, High Class, Itabots Kids e Itabotinhos (TBR 2026, categoria High).

- **Sem login:** qualquer pessoa vê o vídeo, a teoria, a trilha, os blocos, a calculadora, as diretrizes e os códigos.
- **Com login (Google ou e-mail e senha):** o aluno registra resultados e salva os valores da equipe.
- **Técnico:** publica diretrizes, versões de código e valores padrão, e acompanha todas as equipes na Central de comando.

O site fica no **GitHub Pages** (gratuito). O login e o banco de dados ficam no **Firebase** (plano gratuito Spark, suficiente para as 4 equipes).

---

## Configuração (uma vez só, cerca de 20 minutos)

### 1. Criar o projeto no Firebase
1. Entre em <https://console.firebase.google.com> com a conta Google do técnico.
2. **Adicionar projeto** → nome `programa-lqr-itabots` → pode desativar o Google Analytics → **Criar projeto**.

### 2. Criar o banco de dados (Firestore)
1. No menu: **Criação → Firestore Database → Criar banco de dados**.
2. Local: `southamerica-east1 (São Paulo)`. Modo: **produção**.
3. Aba **Regras**: apague o que estiver lá, cole todo o conteúdo do arquivo `firestore.rules` deste repositório e clique em **Publicar**.

### 3. Ativar o login
1. **Criação → Authentication → Vamos começar**.
2. Aba **Método de login**: ative **Google** (escolha o e-mail de suporte) e **E-mail/senha**.

### 4. Autorizar o endereço do site
1. Ainda em **Authentication → Configurações → Domínios autorizados → Adicionar domínio**.
2. Coloque o endereço do GitHub Pages, por exemplo `seu-usuario.github.io` (sem `https://` e sem o nome do repositório).

### 5. Ligar o site ao Firebase
1. **Configurações do projeto** (engrenagem) → **Seus apps** → ícone **`</>`** (Web) → apelido `site` → **Registrar app**. Não precisa ativar o Hosting.
2. Copie o objeto `firebaseConfig = { ... }` que aparece.
3. Abra o arquivo `firebase-config.js` deste repositório (no GitHub: clique no arquivo → lápis ✏️), troque `null` pelo objeto copiado e salve (**Commit changes**).

### 6. Cadastrar o técnico
1. **Firestore Database → Dados → Iniciar coleção**: ID da coleção `admins`.
2. ID do documento: o **e-mail Google do técnico**, exatamente como ele entra (ex.: `tecnico@gmail.com`).
3. Adicione um campo qualquer, por exemplo `ativo` (boolean) = `true` → **Salvar**.
4. Repita para cada técnico. O técnico precisa entrar no site **com o Google** (o e-mail precisa ser verificado).

### 7. Publicar no GitHub Pages
1. No repositório: **Settings → Pages**.
2. **Source:** `Deploy from a branch` · **Branch:** `main` · pasta `/ (root)` → **Save**.
3. Em 1 ou 2 minutos aparece o endereço: `https://seu-usuario.github.io/programa-lqr-itabots/`.

### 8. Primeiro acesso do técnico
1. Abra o site, clique em **Entrar → Entrar com Google** com o e-mail cadastrado no passo 6. No topo deve aparecer **“Técnico · …”**.
2. Vá em **4 · Central de comando → Carregar dados iniciais**. Isso traz os valores padrão (K_Y 6,9, K_TH 3,0…), os 3 códigos aprovados e a primeira diretriz.
3. Envie o endereço do site para os alunos.

---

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
| `firebase-config.js` | **Onde colar a configuração do seu projeto** (passo 5) |
| `firestore.rules` | Regras de segurança do banco (passo 2) |
| `seed.js` | Dados iniciais do botão “Carregar dados iniciais” |
| `img/` | Logos das equipes |

## Problemas comuns
| O que aparece | O que fazer |
|---|---|
| “Banco de dados não configurado” | Falta o passo 5 (`firebase-config.js`). |
| “Este endereço ainda não está autorizado” ao entrar | Falta o passo 4. |
| “Esse tipo de login não está ativado” | Falta o passo 3. |
| Técnico entra mas aparece “Aluno” | O e-mail no passo 6 não é igual ao do login, ou entrou com e-mail/senha em vez do Google. |
| Narração do vídeo não aparece | O navegador não tem voz em português; as legendas continuam funcionando. |
