# Doa+ API

API REST desenvolvida para o gerenciamento de doadores, projetos sociais, doações, despesas e auditoria do projeto **Doa+**.

## Tecnologias

- **Node.js** (v24.14.0) com ES Modules
- **TypeScript** (`tsx` para desenvolvimento)
- **Fastify** (`@fastify/cors`)
- **Prisma ORM** (v7.10.1) com **SQLite** (`dev.db`)
- **Jest** (`ts-jest`) para testes automatizados

## Estrutura do projeto

```text
doa-mais/
└── backend/
    ├── prisma/
    │   ├── schema.prisma
    │   └── migrations/
    ├── src/
    │   ├── lib/
    │   │   └── prisma.ts
    │   ├── routes/
    │   │   ├── auditoria.ts
    │   │   ├── dashboard.ts
    │   │   ├── despesas.ts
    │   │   ├── doacoes.ts
    │   │   ├── doadores.ts
    │   │   ├── projetos.ts
    │   │   ├── health.test.ts
    │   │   └── validacoes.test.ts
    │   └── server.ts
    ├── jest.config.ts
    ├── package.json
    ├── prisma.config.ts
    └── tsconfig.json```

### Como executar o projeto

### 1. Instalar dependências

```bash
cd backend
npm install

### 2. Configurar o banco de dados (SQLite)

O arquivo de banco local é gerado em `backend/dev.db` (ignorado pelo `.gitignore`). Para criar/atualizar as tabelas a partir das migrations:

```bash
npx prisma migrate dev
```
*(Opcional) Para visualizar os dados do `backend/dev.db`: use a extensão **SQLite Viewer** no VS Code ou o **DB Browser for SQLite**.*
