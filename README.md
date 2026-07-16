# paqta — Proyecto Integrador de Microservicios

> MVP de arquitectura de microservicios · Arquitectura de Software / Microservicios · 7.° semestre · Entrega por avances.
>
> Este repo es el **hub académico** del proyecto integrador: centraliza la evidencia de los 3 avances
> y referencia los repositorios reales del producto **paqta** (SaaS de gestión de agencias y propuestas)
> del cual se tomó el dominio simplificado para el MVP de clase.

## 👥 Equipo
| Integrante | Rol | GitHub |
|---|---|---|
| Olivier Paspuel | Backend / Arquitectura | [@vieerr](https://github.com/vieerr) |
| <<Nombre 2>> | Transportes / gRPC | @usuario |
| <<Nombre 3>> | Seguridad / Observabilidad | @usuario |
| <<Nombre 4 (opcional)>> | Documentación / QA | @usuario |

## 🔗 Repositorios reales de paqta (referencia de dominio)
El MVP de este proyecto integrador **simplifica** el dominio del producto real *paqta* para
cumplir el alcance de la materia (2–3 entidades, sin features de negocio). Estos son los
repositorios productivos de los que se tomó la inspiración de dominio:

| Repo | Rol en paqta real | Análogo en el MVP académico |
|---|---|---|
| [paqta](https://github.com/vieerr/paqta) | Frontend Next.js | — (fuera de alcance, solo backend) |
| [pq-auth-ms](https://github.com/vieerr/pq-auth-ms) | Autenticación (SST/Lambda) | **svc-auth** — salto 1 de la cadena síncrona |
| [pq-agency-ms](https://github.com/vieerr/pq-agency-ms) | Gestión de agencias | **svc-agency** — persistencia Agencias/Propuestas + emisor de eventos |
| [pq-proposals-ms](https://github.com/vieerr/pq-proposals-ms) | Propuestas comerciales | Entidad `Proposal` dentro de **svc-agency** |
| [pq-billing-ms](https://github.com/vieerr/pq-billing-ms) | Facturación | — (T2/T3 si aplica) |
| [pq-files-ms](https://github.com/vieerr/pq-files-ms) | Archivos | — (T2/T3 si aplica) |
| [pq-magic-link-ms](https://github.com/vieerr/pq-magic-link-ms) | Enlaces mágicos / notificaciones por correo | **svc-notifications** — consumidor de eventos |

> Los servicios reales de paqta usan arquitectura serverless (AWS Lambda + SST), sin transporte
> TCP ni Gateway de microservicios. Para esta materia se reconstruyó un **MVP NestJS equivalente**
> (mismo dominio, arquitectura de microservicios clásica) que sí permite demostrar TCP, Redis,
> acoplamiento temporal y acumulación de latencia — temas que la infraestructura serverless real no expone.

## 🧩 Descripción del MVP
El dominio simplificado gira en torno a **agencias que reciben propuestas comerciales**, con
notificaciones que se disparan cuando se crea una propuesta. Solo 3 entidades (`Agency`, `Proposal`,
`Notification`), sin lógica de negocio adicional: el esfuerzo está en la arquitectura de comunicación.

- **MS 1 — svc-auth:** valida la sesión (simulado) y es el **primer salto** de la cadena síncrona TCP.
- **MS 2 — svc-agency:** persiste `Agency` y `Proposal` (TypeORM + Postgres); es el **segundo salto**
  síncrono y el **emisor** del evento asíncrono `proposal.created` (Redis).
- **MS 3 — svc-notifications:** consume el evento `proposal.created` por Redis y persiste una `Notification`.
- **API Gateway:** punto único de entrada HTTP (`/api/agencies`, `/api/proposals`).

## 🛠️ Stack
- **Framework:** NestJS (monorepo, `nest-cli.json` con 4 apps)
- **Síncrono:** TCP (`@nestjs/microservices`, `Transport.TCP`) · **Eventos:** Redis (`Transport.REDIS`)
- **BD:** PostgreSQL + TypeORM (`synchronize: true` para el MVP) · **Contenedores:** Docker Compose

## ▶️ Cómo ejecutar
```bash
docker compose up -d --build
docker compose ps

# Camino síncrono (TCP, 2 saltos: Gateway -> svc-auth -> svc-agency)
curl http://localhost:3000/api/agencies

# Camino asíncrono (Redis: svc-agency emite, svc-notifications consume sin bloquear)
curl -X POST http://localhost:3000/api/proposals \
  -H "Content-Type: application/json" \
  -d '{"title":"Propuesta demo","agencyId":"demo"}'

# Benchmarks
node benchmark.js       http://localhost:3000/api/agencies   200
node benchmark-async.js http://localhost:3000/api/proposals  200
```

## 🏗️ Arquitectura

```mermaid
flowchart LR
    subgraph Cliente
        C[curl / Postman]
    end

    C -->|HTTP| GW[API Gateway :3000]

    subgraph "Camino síncrono (TCP, espera respuesta)"
        GW -->|TCP send: auth.listAgencies| AUTH[svc-auth :3001]
        AUTH -->|TCP send: agencies.findAll| AGENCY[svc-agency :3002]
        AGENCY -->|Postgres| DB[(Postgres)]
    end

    subgraph "Camino asíncrono (Redis, no espera)"
        GW -->|TCP send: proposals.create| AGENCY
        AGENCY -.->|emit proposal.created| REDIS[(Redis)]
        REDIS -.->|event proposal.created| NOTIF[svc-notifications]
        NOTIF -->|Postgres| DB
    end
```

- Flechas **sólidas** = síncrono, petición-respuesta, bloquea hasta obtener respuesta o timeout.
- Flechas **punteadas** = asíncrono, publicar/suscribir, el emisor continúa sin esperar al consumidor.

## 🧭 Metodología
- **Kanban:** tabla Markdown en [`TABLERO_KANBAN.md`](./TABLERO_KANBAN.md) (no se usó GitHub Projects este corte).
- **Ramificación:** **GitHub Flow** — `main` como rama estable, ramas `feat/<componente>` por microservicio,
  merge a `main` al cerrar cada tarjeta, tag por avance (`v1-avance1`).
- **Commits semánticos:** Conventional Commits (`feat`, `fix`, `docs`, `chore`, `ci`). Ejemplos reales de este avance:
  ```
  feat(svc-agency): agregar entidades Agency y Proposal con TypeORM
  feat(svc-auth): reenviar petición a svc-agency por TCP (salto 2/2)
  feat(gateway): exponer /api/agencies y /api/proposals
  feat(svc-notifications): consumir evento proposal.created vía Redis
  fix(svc-agency): agregar ioredis para habilitar Transport.REDIS
  docs(readme): documentar Avance 1 con latencias y prueba de caída
  ci(compose): definir docker-compose con Postgres, Redis y 4 servicios
  ```

## 🗺️ Patrones y principios aplicados
- **API Gateway:** `apps/gateway` como único punto de entrada HTTP hacia los microservicios TCP internos.
- **Proxy / Petición-respuesta:** `ClientProxy` de NestJS (`@nestjs/microservices`) para las llamadas TCP encadenadas.
- **Publisher/Subscriber:** `ClientProxy.emit()` en `svc-agency` (publisher) y `@EventPattern()` en `svc-notifications`
  (subscriber) sobre Redis.
- **Inyección de Dependencias (DIP):** repositorios TypeORM y `ClientProxy` inyectados por constructor en los
  `*.service.ts` (ninguna clase instancia sus dependencias directamente).
- **DTO + Pipes (SRP):** `ValidationPipe` global en el Gateway; separación estricta controller (transporte) /
  service (lógica) / entity (persistencia) en cada microservicio.
- **Exception Filters / manejo de excepciones:** `try/catch` + `RpcException` en la capa de servicios de los
  microservicios TCP/Redis; `HttpException` con códigos específicos (`503`, `502`) en el Gateway para no
  propagar errores internos sin contexto.

---

## 🟢 Avance 1 — Acoplamiento temporal y latencia · `tag v1-avance1`

### Caminos
- **Síncrono (TCP):** Gateway → svc-auth → svc-agency (`GET /api/agencies`, 2 saltos encadenados).
- **Asíncrono (Redis):** Gateway → svc-agency publica `proposal.created`; svc-notifications consume sin bloquear
  (`POST /api/proposals`).

### 📈 Latencia (con `benchmark.js` / `benchmark-async.js`, 200 peticiones c/u, entorno local Docker Compose)

| Camino | Endpoint | Promedio (ms) | p95 (ms) | Máx (ms) |
|---|---|---|---|---|
| Síncrono (TCP, 2 saltos) | `GET /api/agencies` | 7.91 | 14.00 | 102.00 |
| Asíncrono (Redis, no espera consumidor) | `POST /api/proposals` | 9.85 | 14.00 | 77.00 |

> Salidas completas en [`docs/bench-sincrono.txt`](./docs/bench-sincrono.txt) y
> [`docs/bench-asincrono.txt`](./docs/bench-asincrono.txt).

### 🧨 Acoplamiento temporal (evidencia real, ver [`docs/prueba-caida.txt`](./docs/prueba-caida.txt))

**1. Apagando `svc-agency`** (downstream de la cadena síncrona):
```
docker compose stop svc-agency
curl http://localhost:3000/api/agencies
→ HTTP 503 {"statusCode":503,"message":"Cadena síncrona falló: un servicio downstream no respondió"}
```

**2. Apagando `svc-notifications`** (consumidor del camino asíncrono), con `svc-agency` arriba:
```
docker compose stop svc-notifications
curl -X POST http://localhost:3000/api/proposals -d '{"title":"...","agencyId":"demo"}'
→ HTTP 201 {"title":"Propuesta con notificaciones caídas", ..., "id":"7a444dca-..."}
```
La propuesta se crea y responde `201` **sin que `svc-notifications` esté vivo**: el evento queda
publicado en Redis y se procesará cuando el consumidor vuelva a levantarse.

### 🧠 Análisis
La latencia se **acumula** en el camino síncrono porque cada salto TCP es bloqueante: el Gateway no
responde al cliente hasta que `svc-auth` responde, y `svc-auth` no responde hasta que `svc-agency`
responde. El tiempo total observado es aproximadamente la suma de los tiempos de cada salto más el
overhead de conexión TCP de cada `ClientProxy`, lo que se refleja en un máximo (102 ms) notoriamente
mayor al promedio cuando hay contención de conexiones. El **acoplamiento temporal** significa que todos
los servicios de la cadena deben estar vivos *al mismo tiempo* para que la operación tenga éxito: al
apagar `svc-agency` (un solo eslabón), la petición síncrona completa falla con `503`, aunque `svc-auth`
y el Gateway estén perfectamente sanos. En cambio, el camino asíncrono **desacopla en el tiempo**
emisor y consumidor: `svc-agency` solo necesita que Redis esté disponible para publicar el evento, no
que `svc-notifications` esté escuchando en ese instante — por eso la petición `POST /api/proposals`
sigue respondiendo `201` incluso con el consumidor apagado.

---
