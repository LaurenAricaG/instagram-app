# Instagram Clone — Proyecto de Práctica (NestJS + Next.js + Supabase)

Proyecto práctico para aprender **NestJS** paso a paso mientras construimos una app estilo Instagram con **Next.js (App Router + Tailwind CSS)**, **Supabase (PostgreSQL)** y flujo real de **Git/GitHub con Pull Requests**.

---

## Stack Tecnológico

- **Monorepo**: `pnpm` workspaces (`apps/api`, `apps/web`)
- **Backend**: NestJS + TypeScript + Prisma + WebSockets (Socket.IO) + Swagger (`http://localhost:3001/api/docs`)
- **Frontend**: Next.js + React + Tailwind CSS (`http://localhost:3000`)
- **Base de datos**: Supabase PostgreSQL + Prisma
- **Testing**: Jest (`@nestjs/testing`)

---

## Arranque Rápido

```bash
# 1. Instalar dependencias de todo el monorepo
pnpm install

# 2. Aplicar migraciones de Prisma en Supabase
pnpm db:migrate

# 3. Levantar API (NestJS) y Web (Next.js) en paralelo
pnpm dev

# 4. Ejecutar tests unitarios de NestJS
pnpm test
```

URLs locales:
- **Frontend (Web)**: http://localhost:3000
- **Backend Health**: http://localhost:3001/api/health
- **Swagger Docs**: http://localhost:3001/api/docs

---

## Flujo de Trabajo con Git y GitHub (`dev` → PR → `main`)

- `main`: rama estable (nunca trabajamos directo aquí).
- `dev`: rama de desarrollo donde se construyen y prueban las fases.

Ciclo por cada fase:
1. Trabajar y hacer commits en `dev` (o en ramas `feat/...` que salen de `dev`).
2. Subir cambios a GitHub:
   ```bash
   git push origin dev
   ```
3. Probar la app localmente en `dev`.
4. Abrir un **Pull Request (PR)** en GitHub de `dev` → `main` y revisar **Files changed**.
5. Hacer **Merge** del PR en GitHub.
6. Sincronizar tu `main` local y volver a `dev`:
   ```bash
   git checkout main
   git pull origin main
   git checkout dev
   git merge main
   ```

---

## Roadmap de Aprendizaje

- [x] **Fase 0**: Git, monorepo `pnpm`, NestJS base + Swagger, Next.js + tema Instagram componentizado
- [x] **Fase 1**: Supabase + Prisma + `UsersModule` (Módulos, DI, DTOs y ValidationPipe)
- [x] **Fase 2**: `AuthModule` (`bcryptjs`, JWT, Guards y `@CurrentUser()`)
- [x] **Fase 3**: `PostsModule` (Subida de imágenes, Interceptors y Feed)
- [x] **Fase 4**: Likes, Comentarios y Guardados (relaciones N:M y llaves compuestas)
- [x] **Fase 5**: Seguidores, Perfil completo y Búsqueda (`FollowsModule`)
- [x] **Fase 6**: Stories 24h (`StoriesModule`) y lista de espectadores
- [x] **Fase 7**: Extra — WebSockets (notificaciones en tiempo real) y tests unitarios en NestJS
