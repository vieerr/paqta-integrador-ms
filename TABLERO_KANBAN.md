# Tablero Kanban — paqta · Proyecto Integrador de Microservicios

> No se usó GitHub Projects (tablero UI) para este corte; se documenta como tabla Markdown
> dentro del repo, tal como permite `GUIA_GENERAL.md` §3.1 cuando no se usa GitHub Projects.

## Avance 1 — `avance-1`

| Backlog | Por hacer | En progreso | En revisión | Hecho |
|---|---|---|---|---|
| Segundo transporte (T2) | — | — | — | Definir dominio del MVP (Agencias/Propuestas/Notificaciones) |
| gRPC entre servicios (T2) | | | | Crear repo `paqta-integrador-ms`, rama `main` |
| JWT + Guard (T3) | | | | Docker Compose base (Gateway + 3 MS + Redis + Postgres) |
| Sentry (T3) | | | | svc-agency: entidades Agency/Proposal + TypeORM |
| | | | | svc-auth: salto 1 cadena síncrona TCP |
| | | | | svc-notifications: consumidor evento Redis |
| | | | | API Gateway HTTP (`/api/agencies`, `/api/proposals`) |
| | | | | Camino síncrono TCP (Gateway→svc-auth→svc-agency) |
| | | | | Camino asíncrono Redis (svc-agency→svc-notifications) |
| | | | | Manejo de excepciones (RpcException/HttpException + try/catch) |
| | | | | Benchmark de latencia (prom/p95/máx) ambos caminos |
| | | | | Prueba de acoplamiento temporal (apagar svc-agency y svc-notifications) |
| | | | | Diagrama de arquitectura + README Avance 1 |
| | | | | Tag `v1-avance1` |

### Tarjetas detalladas

- [x] Definir dominio del MVP (3 microservicios + Gateway)
- [x] Crear repo, proteger `main`, ramas base (`feat/...`)
- [x] Docker Compose base (Gateway + 3 MS + Redis + Postgres)
- [x] svc-auth, svc-agency, svc-notifications (CRUD mínimo + persistencia TypeORM)
- [x] API Gateway (entrada HTTP)
- [x] Camino síncrono con TCP (cadena Gateway→svc-auth→svc-agency)
- [x] Camino asíncrono con Redis (evento `proposal.created`, emisor no bloquea)
- [x] Manejo de excepciones en la capa de servicios
- [x] Benchmark de latencia (prom/p95/máx) — `benchmark.js` / `benchmark-async.js`
- [x] Prueba de acoplamiento temporal (tumbar `svc-agency` y `svc-notifications`)
- [x] Diagrama de arquitectura v1 + README Avance 1
- [x] Tag `v1-avance1`
