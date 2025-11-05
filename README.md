# Vote JA - Sistema de Votação de Fantasias 🎭

Aplicação web para criação e gerenciamento de campanhas de votação com upload de fotos, resultados em tempo real e painel administrativo.

## 🌟 Funcionalidades

- ✅ Criar campanhas de votação com opções personalizáveis (A, B, C, etc.)
- 📸 Upload e exibição de múltiplas fotos por opção em carrossel
- 🔍 Lightbox/modal expansível com visualização em tela cheia
- 🗳️ Dois modos de votação: escolha única ou múltipla escolha
- 🔒 Controle de status: votação aberta/fechada com validação backend
- 🔗 Links compartilháveis para votação
- 📊 Dashboard de resultados em tempo real com gráficos
- 👨‍💼 Interface administrativa com edição inline de nomes
- 🔐 Sistema de autenticação para administradores
- 🎨 Design responsivo com tema personalizado

## 🚀 Quick Start

### Desenvolvimento Local

```bash
# Instalar dependências
npm install

# Configurar variáveis de ambiente
cp .env.example .env
# Edite .env com suas credenciais

# Push do schema para o banco de dados
npm run db:push

# Iniciar servidor de desenvolvimento
npm run dev
```

Acesse: `http://localhost:5000`

**Login Admin:**
- Username: `adm`
- Password: `Ja@vote2025!`

## 📦 Deploy

Consulte o arquivo **[DEPLOY.md](./DEPLOY.md)** para instruções detalhadas de deployment.

### Deploy Rápido

**Vercel (Recomendado para fullstack):**
```bash
# Instalar Vercel CLI
npm install -g vercel

# Deploy
vercel --prod
```

**Firebase (Para frontend estático):**
```bash
# Instalar Firebase CLI
npm install -g firebase-tools

# Build e deploy
npm run build
firebase deploy
```

## 🛠️ Stack Tecnológica

### Frontend
- **React 18** com TypeScript
- **Vite** para build e desenvolvimento
- **Wouter** para roteamento
- **TanStack Query** para gerenciamento de estado
- **shadcn/ui** + Radix UI para componentes
- **Tailwind CSS** para estilização

### Backend
- **Node.js** + **Express**
- **TypeScript**
- **Drizzle ORM**
- **PostgreSQL** (Neon serverless)

### Storage
- **Google Cloud Storage** para imagens
- **Firebase** (integração configurada)

## 📁 Estrutura do Projeto

```
vote-ja/
├── api/                    # Serverless functions (Vercel)
├── client/                 # Frontend React/Vite
│   ├── src/
│   │   ├── components/     # Componentes UI
│   │   ├── contexts/       # React Context (Auth)
│   │   ├── pages/          # Páginas da aplicação
│   │   └── lib/            # Utilidades e configurações
├── server/                 # Backend Express
│   ├── routes.ts          # Rotas da API
│   ├── storage.ts         # Camada de dados
│   └── index.ts           # Entry point
├── shared/                # Código compartilhado
│   └── schema.ts          # Schema do banco e tipos
├── firebase.json          # Config Firebase Hosting
├── vercel.json            # Config Vercel
└── DEPLOY.md              # Guia de deployment
```

## 🔧 Scripts Disponíveis

```bash
# Desenvolvimento
npm run dev              # Inicia dev server (frontend + backend)

# Build
npm run build            # Build completo (frontend + backend)

# Produção
npm start                # Inicia servidor de produção

# Banco de dados
npm run db:push          # Aplica schema ao banco

# Type checking
npm run check            # Verifica tipos TypeScript

# Deploy (após build)
vercel --prod            # Deploy na Vercel
firebase deploy          # Deploy no Firebase
```

## 🗄️ Banco de Dados

### Schema

**Tabelas:**
- `campaigns` - Metadados das campanhas
- `campaign_options` - Opções de votação (A, B, C...)
- `votes` - Registros de votos

### Migrations

```bash
# Aplicar schema ao banco
npm run db:push

# Se necessário forçar (cuidado em produção!)
npm run db:push -- --force
```

## 🔐 Variáveis de Ambiente

Copie `.env.example` para `.env` e configure:

```bash
# Banco de dados
DATABASE_URL=postgresql://user:pass@host/db

# Sessão
SESSION_SECRET=sua-chave-secreta

# Object Storage
DEFAULT_OBJECT_STORAGE_BUCKET_ID=seu-bucket-id

# Firebase (opcional - prefixar com VITE_)
VITE_FIREBASE_API_KEY=...
VITE_FIREBASE_AUTH_DOMAIN=...
# ... (veja .env.example)
```

**⚠️ Importante:** 
- Variáveis frontend devem começar com `VITE_`
- Nunca commite `.env` no Git

## 🎨 Personalização

### Logo
Substitua o placeholder "JA" editando os componentes em:
- `client/src/pages/Home.tsx`
- `client/src/pages/Login.tsx`
- `client/src/pages/CreateCampaign.tsx`
- etc.

### Cores
Edite `client/src/index.css` para personalizar o tema.

### Credenciais Admin
Atualmente hardcoded em `client/src/contexts/AuthContext.tsx`:
```typescript
username: "adm"
password: "Ja@vote2025!"
```

Para produção, implemente autenticação server-side.

## 📱 Funcionalidades Principais

### Criar Campanha
1. Login como admin
2. Clique em "Criar Nova Campanha"
3. Preencha detalhes e upload de fotos
4. Compartilhe o link de votação

### Votar
1. Acesse o link da campanha
2. Digite seu nome
3. Selecione opção(ões)
4. Confirme voto

### Ver Resultados
1. Login como admin
2. Clique em "Ver Resultados"
3. Visualize gráficos e distribuição
4. Edite nomes inline (clique no ícone de lápis)

## 🔒 Segurança

### Produção
- [ ] Implementar autenticação server-side
- [ ] Usar httpOnly cookies para sessões
- [ ] Configurar CORS adequadamente
- [ ] Revisar permissões do bucket storage
- [ ] Usar variáveis de ambiente seguras
- [ ] Habilitar SSL/HTTPS (automático Vercel/Firebase)

### Limitações Atuais
- Autenticação client-side (não recomendado para produção)
- Credenciais hardcoded
- Sem rate limiting

## 🐛 Troubleshooting

**Erro de conexão com banco:**
- Verifique `DATABASE_URL`
- Confirme que o banco está acessível

**Imagens não carregam:**
- Verifique configuração do bucket
- Confirme permissões públicas

**404 ao recarregar página:**
- Vercel: Já configurado em `vercel.json`
- Firebase: Já configurado em `firebase.json`

**Variáveis de ambiente não funcionam:**
- Frontend: Devem começar com `VITE_`
- Faça rebuild após adicionar variáveis

## 📄 Licença

MIT

## 🤝 Contribuindo

1. Fork o projeto
2. Crie uma branch (`git checkout -b feature/nova-funcionalidade`)
3. Commit suas mudanças (`git commit -m 'Adiciona nova funcionalidade'`)
4. Push para a branch (`git push origin feature/nova-funcionalidade`)
5. Abra um Pull Request

## 📞 Suporte

Para problemas ou dúvidas:
1. Consulte [DEPLOY.md](./DEPLOY.md)
2. Verifique os logs da plataforma
3. Revise a documentação oficial

---

**Vote JA** - Desenvolvido com ❤️
