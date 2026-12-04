# Inicialização local do MVP

## Requisitos

- Node.js compatível com o Vite/Prisma instalados no projeto.
- MySQL local com um banco chamado `gestao_autonomos` (ou outro nome em `DATABASE_URL`).

Copie `.env.example` para `.env` dentro de `backend/` e configure `DATABASE_URL`, `AUTH_JWT_SECRET`, `ADMIN_NAME`, `ADMIN_EMAIL` e `ADMIN_PASSWORD`. Para demonstração local, os valores ilustrativos do arquivo são `admin@demo.local` e `AdminDemo2026!`; altere-os antes de qualquer uso fora da apresentação.

## Banco e administrador

No diretório `backend/`, instale dependências e aplique as migrations em um banco local:

```sh
npm install
npx prisma migrate deploy
npx prisma generate
npm run db:seed
```

O seed configura `profissional-principal`, cria/atualiza a credencial administrativa e adiciona os serviços e horários demonstrativos ausentes. A senha é gravada com bcrypt. O seed exige as três variáveis `ADMIN_*`; não existe senha embutida como fallback.

Ordem das migrations existentes:

1. `20261202000000_initial_backend`
2. `20261204120000_add_service_description`
3. `20261204130000_add_admin_credentials`

Essas migrations foram apenas revisadas no código desta tarefa; nenhuma foi aplicada. Confirme o estado e faça backup do banco local antes de executar. Não use o banco de produção.

## Executar

Terminal 1, dentro de `backend/`:

```sh
npm run dev
```

Terminal 2, dentro de `front/`:

```sh
npm install
npm run dev
```

Com Vite, a API deve estar acessível no mesmo host via `/api` (ou defina `VITE_API_URL`). O login de demonstração usa as variáveis `ADMIN_EMAIL` e `ADMIN_PASSWORD` do seed.

## Rotas principais

- Público: `GET /api/services`, `GET /api/availability?date=AAAA-MM-DD&serviceId=...`, `POST /api/appointments`.
- Login: `POST /api/auth/login` com `{ "email": "...", "password": "..." }`.
- Administrativo (Bearer): `GET/POST /api/admin/services`, `GET/PATCH /api/admin/services/:id`, `PATCH /api/admin/services/:id/status`, `GET /api/clients`, `GET /api/appointments`, `PATCH /api/appointments/:id`, `POST /api/appointments/:id/cancel`.

A criação pública aceita `name`, `phone`, `serviceId`, `date`, `startTime` e `notes` opcional. O servidor busca/reutiliza o cliente pelo telefone normalizado, usa preço e duração do serviço no banco e define o status inicial.
