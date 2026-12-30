# Doa+

Sistema full-stack de gestão de doadores, projetos sociais, doações, despesas e transparência financeira, com trilha de auditoria e exportação em CSV.

## Tecnologias

- **Backend:** Node.js (v24.14.0) com ES Modules, TypeScript (`tsx`), Fastify (`@fastify/cors`), Prisma ORM (v7.10.1) com SQLite (`dev.db`) e Jest (`ts-jest`) para testes automatizados
- **Frontend:** React, Vite e TypeScript

## Estrutura do projeto

```text
doa-mais/
├── backend/
│   ├── prisma/
│   │   ├── schema.prisma
│   │   └── migrations/
│   ├── src/
│   │   ├── lib/
│   │   │   └── prisma.ts
│   │   ├── routes/
│   │   │   ├── auditoria.ts
│   │   │   ├── dashboard.ts
│   │   │   ├── despesas.ts
│   │   │   ├── doacoes.ts
│   │   │   ├── doadores.ts
│   │   │   ├── projetos.ts
│   │   │   ├── health.test.ts
│   │   │   └── validacoes.test.ts
│   │   └── server.ts
│   ├── jest.config.ts
│   ├── package.json
│   ├── prisma.config.ts
│   └── tsconfig.json
└── frontend/
    └── src/
        ├── api.ts
        └── App.tsx
```

## Como executar o projeto

### 1. Backend

```bash
cd backend
npm install
npx prisma generate
npx prisma migrate dev
npm run dev
```

- API disponível em `http://localhost:3333` (documentação interativa em `/docs`, quando habilitada)
- Verificação de tipos: `npx tsc --noEmit`
- *(Opcional) Para visualizar os dados do `backend/dev.db`: use a extensão **SQLite Viewer** no VS Code ou o **DB Browser for SQLite**.*

### 2. Frontend

```bash
cd frontend
npm install
npm run dev
```

- Interface disponível em `http://localhost:5173`
- Verificação de tipos e build: `npx tsc --noEmit` e `npm run build`

## Funcionalidades implementadas

- **Dashboard:** resumo financeiro (total arrecadado, despesas e saldo disponível) e acompanhamento de metas por projeto.
- **Doadores:** cadastro com validação de campos obrigatórios, normalização de e-mail e tratamento de duplicidade (`P2002` mapeado para `409 Conflict`).
- **Projetos, Doações e Despesas:** registro e listagem integrados ao resumo financeiro.
- **Auditoria:** log automático de eventos (`CREATE`) com filtros por entidade, ação e busca textual.
- **Exportação CSV:** download do log de auditoria respeitando os filtros ativos, com UTF-8 BOM e separador `;` para abertura direta em planilhas.

## Melhorias futuras

- Rotas e ações de edição/exclusão (`PUT`/`PATCH` e `DELETE`) com recálculo consistente de saldo e histórico de auditoria.
