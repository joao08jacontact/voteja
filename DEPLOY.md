# Guia de Deployment - Vote JA

Este guia explica como fazer deploy da aplicação Vote JA tanto na **Vercel** quanto no **Firebase**.

## 📋 Pré-requisitos

- Node.js 18+ instalado
- Conta no [Vercel](https://vercel.com) (para deploy na Vercel)
- Conta no [Firebase](https://console.firebase.google.com) (para deploy no Firebase)
- Banco de dados PostgreSQL configurado (recomendamos [Neon](https://neon.tech))
- Bucket de armazenamento configurado (Google Cloud Storage ou Replit Object Storage)

## 🚀 Opção 1: Deploy na Vercel

A Vercel é ideal para aplicações fullstack com serverless functions.

### 1. Preparar Variáveis de Ambiente

Copie o arquivo `.env.example` para `.env` e preencha todas as variáveis:

```bash
cp .env.example .env
```

Variáveis obrigatórias:
- `DATABASE_URL` - URL de conexão PostgreSQL
- `SESSION_SECRET` - Segredo para sessões
- `BLOB_READ_WRITE_TOKEN` - Token do Vercel Blob Storage (gerado automaticamente ao conectar Blob)
- Variáveis PostgreSQL individuais (PGHOST, PGPORT, etc.)

**Nota sobre armazenamento de imagens:**
- Na Vercel, use **Vercel Blob Storage** (conecte na aba Storage do seu projeto)
- No Replit, use Replit Object Storage (`DEFAULT_OBJECT_STORAGE_BUCKET_ID`, etc.)

### 2. Build Local (teste)

```bash
npm install
npm run build
```

Isso vai:
- Compilar o frontend Vite para `dist/public`
- Compilar o backend Express para `dist`

### 3. Deploy na Vercel

#### Via CLI:

```bash
# Instalar Vercel CLI
npm install -g vercel

# Login
vercel login

# Deploy
vercel
```

#### Via Dashboard (Recomendado):

1. Acesse [vercel.com/dashboard](https://vercel.com/dashboard)
2. Clique em **"Add New"** → **"Project"**
3. Importe seu repositório Git
4. Configure:
   - **Framework Preset**: Vite
   - **Build Command**: `npm run build`
   - **Output Directory**: `dist/public`
   - **Install Command**: `npm install`

5. **Configure Vercel Blob Storage** (para upload de imagens):
   - Vá em **Storage** → **Create Database** → **Blob**
   - Nome: `vote-ja-images` (ou o que preferir)
   - Clique em **Create**
   - A variável `BLOB_READ_WRITE_TOKEN` será criada automaticamente

6. Adicione as variáveis de ambiente:
   - Vá em **Settings** → **Environment Variables**
   - Adicione todas as variáveis do `.env`:
     - `DATABASE_URL`
     - `SESSION_SECRET`
     - `PGHOST`, `PGPORT`, `PGUSER`, `PGPASSWORD`, `PGDATABASE`
   - ⚠️ **Importante**: Variáveis para o frontend devem começar com `VITE_`
   - **Não precisa** adicionar `BLOB_READ_WRITE_TOKEN` manualmente (já foi criado)

7. Clique em **Deploy**

### 4. Verificar Deploy

Após o deploy, teste:
- Frontend: `https://seu-projeto.vercel.app`
- API: `https://seu-projeto.vercel.app/api/campaigns`

### Limitações da Vercel

- Serverless functions têm timeout de 10 segundos (plano gratuito)
- Cold starts podem ocorrer (~1-2 segundos)
- Cada requisição API cria uma nova instância da função

---

## 🔥 Opção 2: Deploy no Firebase

O Firebase Hosting é ideal para aplicações estáticas com integração Firebase.

### 1. Instalar Firebase CLI

```bash
npm install -g firebase-tools
```

### 2. Login no Firebase

```bash
firebase login
```

### 3. Inicializar Firebase (já configurado)

O projeto já está configurado com:
- `firebase.json` - Configuração do hosting
- `.firebaserc` - Projeto Firebase (voteja-267e5)
- `client/src/lib/firebase.ts` - SDK do Firebase

### 4. Build para Produção

```bash
npm run build
```

### 5. Deploy no Firebase

```bash
firebase deploy
```

Ou apenas o hosting:

```bash
firebase deploy --only hosting
```

### 6. Configurar Variáveis de Ambiente

Para variáveis do Firebase no frontend, crie um arquivo `.env.production`:

```bash
VITE_FIREBASE_API_KEY=AIzaSyA-wD_NhdGgLiiiMWlKKm48dDp-_WsVbDo
VITE_FIREBASE_AUTH_DOMAIN=voteja-267e5.firebaseapp.com
VITE_FIREBASE_PROJECT_ID=voteja-267e5
VITE_FIREBASE_STORAGE_BUCKET=voteja-267e5.firebasestorage.app
VITE_FIREBASE_MESSAGING_SENDER_ID=663616262467
VITE_FIREBASE_APP_ID=1:663616262467:web:7b31c3944ab82bfe7d5ff6
VITE_FIREBASE_MEASUREMENT_ID=G-L0K9HVXKJX
```

### 7. Verificar Deploy

Após o deploy, acesse:
- `https://voteja-267e5.web.app`
- `https://voteja-267e5.firebaseapp.com`

### ⚠️ Limitações do Firebase Hosting

O Firebase Hosting serve apenas arquivos estáticos. Para usar o backend Express:

**Opção A: Usar Firebase Functions (não configurado ainda)**
- Migraria o backend Express para Firebase Functions
- Custo adicional conforme uso

**Opção B: Backend separado**
- Manter backend na Vercel ou outro serviço
- Frontend no Firebase
- Configurar CORS

---

## 🎯 Recomendação

### Para Produção: **Vercel**
✅ Suporta backend Express nativamente  
✅ Deploy automático via Git  
✅ Fácil configuração de variáveis  
✅ SSL automático  
✅ Serverless functions incluídas  

### Para Frontend Estático: **Firebase**
✅ Excelente para CDN global  
✅ Grátis para baixo tráfego  
✅ Integração nativa com serviços Firebase  
❌ Requer Firebase Functions para backend (custo adicional)  

---

## 🔧 Configuração do Banco de Dados

### Usando Neon (Recomendado)

1. Crie conta em [neon.tech](https://neon.tech)
2. Crie um novo projeto
3. Copie a connection string
4. Adicione em `DATABASE_URL`

### Migrations

```bash
# Push schema para o banco
npm run db:push
```

---

## 🗂️ Configuração do Object Storage

### Google Cloud Storage

1. Crie um bucket no GCS
2. Configure permissões públicas para a pasta `public/`
3. Adicione as credenciais nas variáveis de ambiente

### Replit Object Storage (alternativa)

Se estiver usando Replit Object Storage, as variáveis já estão configuradas.

---

## 📊 Monitoramento

### Vercel
- Dashboard: [vercel.com/dashboard](https://vercel.com/dashboard)
- Logs: Acesse o projeto → Deployments → Logs

### Firebase
- Console: [console.firebase.google.com](https://console.firebase.google.com)
- Analytics: Ativado com `measurementId`

---

## 🐛 Troubleshooting

### Erro: "Cannot find module"
```bash
# Limpar e reinstalar
rm -rf node_modules dist
npm install
npm run build
```

### Erro: Database connection
- Verifique `DATABASE_URL`
- Confirme que o IP da Vercel está liberado no firewall do banco

### Erro: 404 ao recarregar página
- Vercel: Verifica `vercel.json` (já configurado)
- Firebase: Verifica `firebase.json` (já configurado)

### Variáveis de ambiente não funcionam
- Frontend: Devem começar com `VITE_`
- Rebuild após adicionar novas variáveis

---

## 📝 Checklist de Deploy

- [ ] Variáveis de ambiente configuradas
- [ ] Banco de dados criado e acessível
- [ ] Object storage configurado
- [ ] Build local bem-sucedido (`npm run build`)
- [ ] Git commit e push (se usar Vercel)
- [ ] Deploy realizado
- [ ] Testes de funcionalidades principais:
  - [ ] Login de admin
  - [ ] Criar campanha
  - [ ] Upload de imagens
  - [ ] Votar
  - [ ] Ver resultados

---

## 🔐 Segurança

### Produção:
1. **Nunca commite** `.env` no Git
2. Use variáveis de ambiente da plataforma
3. Configure CORS adequadamente
4. Use HTTPS (automático em Vercel e Firebase)
5. Revise permissões do bucket de storage

### Autenticação:
- Atualmente usa credenciais hardcoded (adm/Ja@vote2025!)
- Para produção, considere implementar:
  - Autenticação via Firebase Auth
  - Sessões server-side com cookies httpOnly
  - OAuth com Google/Facebook

---

## 📞 Suporte

Em caso de problemas:
1. Verifique os logs da plataforma
2. Consulte documentação oficial:
   - [Vercel Docs](https://vercel.com/docs)
   - [Firebase Docs](https://firebase.google.com/docs)
3. Revise este guia de troubleshooting

---

**Vote JA** - Sistema de Votação de Fantasias 🎭
