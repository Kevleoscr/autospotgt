# Auto Spot GT — Aplicación Web (`web/`)

Repositorio Git y entorno Dockerizado del prototipo **Auto Spot GT** construido con **Next.js 15 (App Router) + Payload CMS 3.94.2 + PostgreSQL 16 + Tailwind CSS + Zod + `pdf-lib`**.

## Arranque con Docker (Puerto `3108`)

```powershell
docker compose up -d --build
```

- **Sitio público:** `http://localhost:3108`
- **Admin CMS (Español):** `http://localhost:3108/admin`
  - **Usuario demo:** `admin@autospotgt.com`
  - **Contraseña demo:** `AutoSpot2026!`
- **Healthcheck:** `http://localhost:3108/api/health`

## Estructura Principal

- `src/collections/` — Colecciones Payload (`Vehicles`, `Brands`, `VehicleCategories`, `Leads`, `FinancingPartners`, `InsurancePartners`, `Media`, `Users`)
- `src/globals/` — Configuración editable (`SiteSettings`, `HomePage`, `ServicesContent`)
- `src/migrations/` — Migraciones PostgreSQL para producción
- `src/seed/` — Seed automático idempotente con catálogo inicial y activos en `seed-assets/`
- `src/app/(frontend)/` — 10 rutas públicas con identidad negro obsidiana + amarillo `#FFCC00`
- `src/app/api/` — Endpoints `/api/health`, `/api/leads` (Zod + rate limit + fotos) y `/api/vehicles/[slug]/pdf`
- `Dockerfile` & `docker-compose.yml` — Multi-stage non-root expuesto en `3108:3000`
