# Setup Vercel - Passo a Passo

Este guia explica como configurar o projeto na Vercel.

## 📋 Pré-requisitos

- Conta no [Vercel](https://vercel.com)
- Repositório Git (GitHub, GitLab ou Bitbucket)
- Banco de dados PostgreSQL configurado

## 🔧 Configuração no Dashboard Vercel

### 1. Import do Projeto

1. Acesse [vercel.com/dashboard](https://vercel.com/dashboard)
2. Clique em **"Add New"** → **"Project"**
3. Selecione seu repositório Git
4. Clique em **"Import"**

### 2. Configurações de Build

Configure as seguintes opções:

**Framework Preset:** Vite

**Build & Development Settings:**
- **Build Command:** `./build.sh` ou deixe padrão
- **Output Directory:** `dist/public`
- **Install Command:** `npm install`

### 3. Variáveis de Ambiente

Vá em **Settings** → **Environment Variables** e adicione:

#### Obrigatórias:

```
DATABASE_URL = postgresql://user:password@host:port/database
SESSION_SECRET = gere-uma-chave-aleatoria-segura
DEFAULT_OBJECT_STORAGE_BUCKET_ID = seu-bucket-id
```

#### PostgreSQL (se usar separadamente):

```
PGHOST = seu-host.neon.tech
PGPORT = 5432
PGUSER = seu-usuario
PGPASSWORD = sua-senha
PGDATABASE = nome-do-banco
```

#### Storage:

```
PUBLIC_OBJECT_SEARCH_PATHS = public/
PRIVATE_OBJECT_DIR = .private/
```

#### Ambiente:

```
NODE_ENV = production
```

#### Firebase (opcional):

```
VITE_FIREBASE_API_KEY = AIzaSyA-wD_NhdGgLiiiMWlKKm48dDp-_WsVbDo
VITE_FIREBASE_AUTH_DOMAIN = voteja-267e5.firebaseapp.com
VITE_FIREBASE_PROJECT_ID = voteja-267e5
VITE_FIREBASE_STORAGE_BUCKET = voteja-267e5.firebasestorage.app
VITE_FIREBASE_MESSAGING_SENDER_ID = 663616262467
VITE_FIREBASE_APP_ID = 1:663616262467:web:7b31c3944ab82bfe7d5ff6
VITE_FIREBASE_MEASUREMENT_ID = G-L0K9HVXKJX
```

**⚠️ Importante:**
- Variáveis para o frontend devem começar com `VITE_`
- Aplique em todos os ambientes (Production, Preview, Development)

### 4. Deploy

1. Clique em **"Deploy"**
2. Aguarde o build (2-3 minutos)
3. Acesse a URL gerada: `https://seu-projeto.vercel.app`

## ✅ Verificação Pós-Deploy

Teste as seguintes funcionalidades:

### Frontend:
- [ ] Homepage carrega: `https://seu-projeto.vercel.app`
- [ ] Login funciona: `/login`
- [ ] Criar campanha: `/campaigns/new`

### API:
- [ ] Listar campanhas: `https://seu-projeto.vercel.app/api/campaigns`
- [ ] Health check funciona

### Storage:
- [ ] Upload de imagens funciona
- [ ] Imagens carregam corretamente

## 🔄 Deploy Contínuo

### Git Push Deploy

Após configuração inicial, cada push para a branch principal faz deploy automático:

```bash
git add .
git commit -m "Sua mensagem"
git push origin main
```

Vercel automaticamente:
1. Detecta o push
2. Executa build
3. Faz deploy
4. Fornece preview URL

### Preview Deploys

Pushes em outras branches criam preview deploys:

```bash
git checkout -b feature/nova-funcionalidade
# faça suas alterações
git push origin feature/nova-funcionalidade
```

Vercel cria uma URL de preview única.

## 🛠️ Configurações Avançadas

### Custom Domain

1. Vá em **Settings** → **Domains**
2. Adicione seu domínio
3. Configure DNS conforme instruções

### Redirects & Rewrites

Já configurado em `vercel.json`:
- `/api/*` → Serverless functions
- `/*` → SPA (index.html)

### Function Configuration

Timeout e memória em `vercel.json`:

```json
{
  "functions": {
    "api/index.js": {
      "maxDuration": 10,
      "memory": 1024
    }
  }
}
```

### Logs

Acesse logs em **Deployments** → selecione deploy → **Logs**

## 🐛 Troubleshooting

### Build Failed

**Erro:** "Build step 'npm run build' exited with 1"

Solução:
1. Verifique logs do build
2. Teste build local: `npm run build`
3. Confirme package.json está correto

### API Errors

**Erro:** "500 Internal Server Error" em `/api/*`

Solução:
1. Verifique variáveis de ambiente
2. Confira logs da function
3. Teste conexão com banco

### Database Connection

**Erro:** "Connection refused" ou timeout

Solução:
1. Verifique `DATABASE_URL`
2. Confirme IP da Vercel está liberado
3. Teste conexão local com mesma URL

### Environment Variables

**Erro:** Variáveis não carregam

Solução:
1. Variáveis frontend precisam `VITE_` prefix
2. Redeploy após adicionar variáveis
3. Verifique escopo (Production/Preview/Development)

## 📊 Monitoramento

### Analytics

Ative em **Analytics** no dashboard:
- Page views
- Performance metrics
- Error tracking

### Logs

Filtre logs por:
- Tipo (Build, Function, Edge)
- Status (Success, Error)
- Timestamp

## 🔐 Segurança

### Secrets

Nunca commite:
- `.env`
- Credenciais
- API keys

Use variáveis de ambiente do Vercel.

### Headers de Segurança

Configure em `vercel.json`:

```json
{
  "headers": [
    {
      "source": "/(.*)",
      "headers": [
        {
          "key": "X-Frame-Options",
          "value": "DENY"
        },
        {
          "key": "X-Content-Type-Options",
          "value": "nosniff"
        }
      ]
    }
  ]
}
```

## 💰 Limites do Plano Gratuito

- **Bandwidth:** 100GB/mês
- **Build Time:** 100 horas/mês
- **Serverless Executions:** 100GB-Hrs
- **Function Timeout:** 10 segundos

Para mais, considere plano Pro.

## 🔗 Links Úteis

- [Vercel Dashboard](https://vercel.com/dashboard)
- [Documentação Vercel](https://vercel.com/docs)
- [Status da Vercel](https://www.vercel-status.com/)
- [Comunidade Vercel](https://github.com/vercel/vercel/discussions)

---

**Dúvidas?** Consulte [DEPLOY.md](./DEPLOY.md) para mais detalhes.
