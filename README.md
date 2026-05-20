# MathQuest — Plataforma Gamificada de Matemática

Plataforma online de matemática gamificada para salas de aula. Alunos acessam pelo celular, respondem desafios e sobem no ranking em tempo real enquanto o professor acompanha tudo pelo painel administrativo.

---

## Funcionalidades

- **35 questões** em 7 níveis de dificuldade (do básico ao padrão SAEB / Prova Brasil)
- **Sistema de XP**: +10 na 1ª tentativa, +7 na 2ª, +4 na 3ª, 0 na 4ª (sempre avança)
- **Ranking em tempo real** por sala — atualiza automaticamente via Firebase `onSnapshot`
- **Painel do professor** com dashboard ao vivo, badge "🔴 AO VIVO", gestão de salas e questões
- **100% responsivo** — funciona no celular sem instalar nada
- **Modo offline** — funciona com localStorage quando Firebase não está configurado
- **Deploy gratuito** na Vercel

---

## Tecnologias

| Tecnologia | Uso |
|---|---|
| HTML5 + CSS3 | Interface |
| JavaScript ES Modules | Lógica do jogo |
| Firebase Firestore v10 (CDN) | Banco de dados em tempo real |
| Vercel | Hospedagem gratuita |

---

## CONFIGURAÇÃO PASSO A PASSO

### PASSO 1 — Criar projeto no Firebase

1. Acesse **https://console.firebase.google.com**
2. Clique em **"Adicionar projeto"**
3. Dê um nome (ex: `mathquest-escola`)
4. Desmarque o Google Analytics (opcional) → clique **Criar projeto**
5. Aguarde a criação e clique em **Continuar**

---

### PASSO 2 — Criar banco de dados Firestore

1. No menu lateral, clique em **Firestore Database**
2. Clique em **Criar banco de dados**
3. Selecione **Modo de produção** → clique **Próximo**
4. Escolha o local (ex: `southamerica-east1` para São Paulo) → clique **Ativar**
5. Aguarde a criação do banco

---

### PASSO 3 — Publicar regras de segurança

1. No Firestore, clique na aba **Regras**
2. Substitua o conteúdo pelo texto abaixo e clique em **Publicar**:

```
rules_version = '2';
service cloud.firestore {
  match /databases/{database}/documents {
    match /salas/{salaId}       { allow read, write: if true; }
    match /questoes/{questaoId} { allow read, write: if true; }
    match /alunos/{alunoId}     { allow read, write: if true; }
    match /config/{doc}         { allow read, write: if true; }
  }
}
```

---

### PASSO 4 — Pegar as credenciais do Firebase

1. Na **engrenagem** (⚙️) → **Configurações do projeto**
2. Role até **Seus apps** → clique em **`</>`** (ícone web)
3. Dê um nome (ex: `MathQuest Web`) → clique **Registrar app**
4. Você verá um bloco como este:

```js
const firebaseConfig = {
  apiKey: "AIzaSy...",
  authDomain: "mathquest-escola.firebaseapp.com",
  projectId: "mathquest-escola",
  storageBucket: "mathquest-escola.appspot.com",
  messagingSenderId: "123456789",
  appId: "1:123456789:web:abcdef123456"
};
```

5. **Copie todos esses valores** — você vai colar no próximo passo

---

### PASSO 5 — Colar as credenciais no projeto

Abra o arquivo **`firebase/config.js`** e substitua os valores `"demo"`:

```js
export const firebaseConfig = {
  apiKey: "AIzaSy...",              // ← cole sua apiKey
  authDomain: "seu-projeto.firebaseapp.com",
  projectId: "seu-projeto",
  storageBucket: "seu-projeto.appspot.com",
  messagingSenderId: "123456789",
  appId: "1:123456789:web:abcdef"
};

export const ADMIN_PASSWORD = "suasenhasegura"; // ← troque a senha do professor!

export const isFirebaseConfigured = () =>
  firebaseConfig.apiKey && firebaseConfig.apiKey !== "demo";
```

Salve o arquivo.

---

### PASSO 6 — Deploy gratuito na Vercel

#### Opção A — Via GitHub (recomendado)

1. Faça upload do projeto para um repositório no **GitHub**
2. Acesse **https://vercel.com** → clique em **Sign Up** (pode usar conta Google)
3. Clique em **New Project** → conecte sua conta GitHub
4. Selecione o repositório `math-game`
5. Clique em **Deploy** (sem mudar nada — o `vercel.json` já configura tudo)
6. Aguarde ~1 minuto → o Vercel gera um link como `mathquest-escola.vercel.app`

#### Opção B — Via Vercel CLI

```bash
npm install -g vercel
cd math-game
vercel
```

Siga as instruções. Ao final, você receberá um link público.

---

### PASSO 7 — Autorizar domínio no Firebase

1. No console Firebase → menu **Authentication** → aba **Configurações**
2. Role até **Domínios autorizados** → clique **Adicionar domínio**
3. Cole seu domínio Vercel (ex: `mathquest-escola.vercel.app`)
4. Clique **Adicionar**

> Sem esse passo o Firebase pode recusar conexões do site publicado.

---

### PASSO 8 — Link público pronto!

Após o deploy, compartilhe com os alunos:

| URL | Quem acessa |
|---|---|
| `https://seuapp.vercel.app/` | Página inicial |
| `https://seuapp.vercel.app/jogar` | **Alunos** — jogo no celular |
| `https://seuapp.vercel.app/admin` | **Professor** — painel |

Gere um QR Code do link `/jogar` em https://qr.io e projete na lousa para os alunos acessarem rapidamente.

---

## Como usar em sala de aula

### Antes da aula

1. Acesse `/admin` → senha: `professor2024` (ou a que você configurou)
2. Vá em **Salas** → crie as turmas (ex: "9º A", "9º B", "3º B")
3. Vá em **Questões** → revise ou adicione questões conforme o conteúdo da aula

### Durante a aula

1. **Alunos** acessam `/jogar` pelo celular → informam nome + turma → INICIAR DESAFIO
2. **Professor** abre `/admin` → painel **Ranking** → vê o badge **🔴 AO VIVO**
3. O ranking atualiza automaticamente a cada resposta de qualquer aluno
4. O painel **Desempenho** mostra detalhes de cada aluno (fase, acertos, tentativas)

---

## Estrutura do projeto

```
math-game/
├── index.html                   ← Página inicial (landing)
├── jogar/
│   └── index.html               ← Área do aluno
├── admin/
│   └── index.html               ← Área do professor
│
├── firebase/
│   ├── config.js                ← ★ EDITAR AQUI com suas credenciais
│   ├── config.example.js        ← Modelo de config
│   ├── services.js              ← Serviços de alto nível (real-time)
│   └── firestore.rules          ← Regras de segurança
│
├── scripts/
│   ├── game/
│   │   └── gameController.js    ← Lógica do jogo + ranking ao vivo
│   ├── admin/
│   │   └── adminController.js   ← Painel do professor + dashboard ao vivo
│   ├── core/
│   │   ├── storage.js           ← Persistência (Firestore modular v10 + localStorage)
│   │   ├── ranking.js           ← Cálculo de ranking
│   │   └── xp.js                ← Sistema de XP
│   ├── services/
│   │   └── firebaseApp.js       ← Inicialização Firebase (singleton)
│   ├── data/
│   │   └── defaultQuestions.js  ← 35 questões padrão (7 níveis × 5)
│   └── config/
│       └── routes.js            ← Rotas da aplicação
│
├── components/
│   ├── modal.js                 ← Modal reutilizável
│   ├── progressBar.js           ← Barra de progresso animada
│   ├── rankingList.js           ← Lista de ranking
│   └── toast.js                 ← Notificações flutuantes
│
├── styles/
│   ├── variables.css            ← Variáveis CSS (cores, gradientes, sombras)
│   ├── base.css                 ← Reset + botões + cards + toast + modal
│   ├── landing.css              ← Página inicial
│   ├── game.css                 ← Área do aluno
│   └── admin.css                ← Painel do professor
│
└── vercel.json                  ← Configuração de deploy (cabeçalhos, cache)
```

---

## Adicionar questões personalizadas

### Via painel admin (sem código)

Acesse `/admin` → **Questões** → **+ Nova questão**:
- Escolha o nível (1–7)
- Defina a ordem dentro do nível
- Escreva o enunciado
- Preencha as 4 alternativas
- Informe o índice da resposta correta (0 = primeira, 1 = segunda, etc.)

### Via código

Edite `scripts/data/defaultQuestions.js`:

```js
{ nivel: 3, ordem: 6, enunciado: "Quanto é 7²?",
  alternativas: ["14","42","49","56"], correta: 2 }
```

---

## Criar salas (turmas)

### Via painel admin

Acesse `/admin` → **Salas** → **+ Nova sala** → informe o nome (ex: "9º A").

### Via código

Edite o array `DEFAULT_SALAS` em `scripts/data/defaultQuestions.js`:

```js
export const DEFAULT_SALAS = [
  { id: "9a", nome: "9º A" },
  { id: "9b", nome: "9º B" },
  // adicione mais salas aqui
];
```

---

## Sistema de XP e Níveis

### XP por tentativa

| Tentativa | XP ganho |
|---|---|
| 1ª (acerto imediato) | +10 XP |
| 2ª tentativa | +7 XP |
| 3ª tentativa | +4 XP |
| 4ª tentativa em diante | +0 XP (sempre avança) |

### Níveis de dificuldade

| Nível | Fases | Tema |
|---|---|---|
| 1 | 1–5 | Muito fácil |
| 2 | 6–10 | Fácil |
| 3 | 11–15 | Médio |
| 4 | 16–20 | Médio avançado |
| 5 | 21–25 | Difícil |
| 6 | 26–30 | Padrão SAEB / Prova Brasil |
| 7 | 31–35 | Avançado |

---

## Teste local (sem publicar)

```bash
npx serve .
```

Acesse `http://localhost:3000/jogar` e `http://localhost:3000/admin`.

Sem Firebase configurado, os dados ficam no `localStorage` do navegador (modo demo — apenas para testes locais).

---

## Solução de problemas

**"Erro de permissão no Firestore"**
→ Verifique se as regras foram publicadas conforme o PASSO 3.

**"Firebase não conecta após o deploy"**
→ Verifique se o domínio Vercel foi adicionado nos domínios autorizados (PASSO 7).

**"Ranking não atualiza em tempo real"**
→ Certifique-se de que `firebase/config.js` não tem `apiKey: "demo"`.

**Faixa amarela "Modo offline" no admin**
→ `firebase/config.js` ainda está com valores de demonstração. Siga os passos 4 e 5.

**"Senha do professor não funciona"**
→ Senha padrão: `professor2024`. Se alterou, use a nova senha. Para resetar, limpe o sessionStorage do navegador (F12 → Application → Session Storage → Limpar).

**Alunos não aparecem no ranking**
→ Confirme que aluno e professor selecionaram a **mesma sala**. No painel, verifique o filtro de turma (ou selecione "Todas as salas").

**Vercel exibe 404 em `/jogar` ou `/admin`**
→ Certifique-se de que `vercel.json` está na raiz do projeto e que as pastas `jogar/` e `admin/` contêm `index.html`.

---

## Segurança

As regras do Firestore permitem leitura e escrita abertas — adequado para uso em sala de aula fechada. Para uso público em larga escala, recomenda-se:

1. Ativar **Firebase Authentication**
2. Atualizar as regras para exigir autenticação em operações de escrita
3. Trocar a senha do admin por algo mais robusto

---

## Licença

Projeto educacional — uso livre em escolas e instituições de ensino.
