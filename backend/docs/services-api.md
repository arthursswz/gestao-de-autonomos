# API do MVP

As respostas seguem `{ "data": ... }`. As rotas administrativas exigem `Authorization: Bearer <token>`.

## Autenticação

- `POST /api/auth/login` recebe `{ "email": "...", "password": "..." }` e retorna `{ data: { token, tokenType: "Bearer", expiresIn: 28800 } }`.

## Catálogo e agendamento público

- `GET /api/services` e `GET /api/services/:id` retornam apenas serviços ativos.
- `GET /api/availability?date=AAAA-MM-DD&serviceId=...` consulta duração do serviço no banco e retorna horários livres.
- `POST /api/appointments` recebe `{ name, phone, serviceId, date, startTime, notes? }`. O backend normaliza o telefone, reutiliza ou cria o cliente, verifica serviço ativo, expediente e conflitos, e registra preço/duração vigentes com status inicial `Confirmado`.

## Administração

- Serviços: `GET/POST /api/admin/services`, `GET/PATCH /api/admin/services/:id`, `PATCH /api/admin/services/:id/status` (`{ active: boolean }`). Não há exclusão física de serviços.
- Clientes: `GET/POST /api/clients`, `GET/PUT/DELETE /api/clients/:id`.
- Agendamentos: `GET /api/appointments`, `PATCH /api/appointments/:id`, `POST /api/appointments/:id/cancel`.
- Disponibilidade: `GET /api/availability/config`, `PUT /api/availability` com `{ days: [...] }`.

O seed cria/atualiza a credencial administrativa a partir de `ADMIN_NAME`, `ADMIN_EMAIL` e `ADMIN_PASSWORD`. Consulte [MVP_SETUP.md](./MVP_SETUP.md) para configuração local e migrations.
