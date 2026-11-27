# Asistente SGSI · ISO/IEC 27001

Aplicación web para levantar información, evaluar riesgos y documentar un Sistema de Gestión de Seguridad de la Información (SGSI) según ISO/IEC 27001:2022. Next.js 14 + Prisma + PostgreSQL.

[![Desplegar en Vercel](https://vercel.com/button)](https://vercel.com/new/clone?repository-url=https%3A%2F%2Fgithub.com%2Fvlacursez%2Fasistente-sgsi-iso27001&env=DATABASE_URL,DIRECT_URL&envDescription=Cadenas%20de%20conexion%20de%20PostgreSQL)
[![Desplegar en Render](https://render.com/images/deploy-to-render-button.svg)](https://render.com/deploy?repo=https://github.com/vlacursez/asistente-sgsi-iso27001)

Para publicarla necesita una base PostgreSQL. Los pasos están en [DEPLOY.md](DEPLOY.md).

## Puesta en marcha local
```bash
docker compose up -d      # PostgreSQL local
cp .env.example .env
npm install
npm run setup             # tablas + catálogo (93 controles, preguntas, reglas)
npm run dev               # http://localhost:3000
```

## Qué incluye
- Proyectos por empresa; la Declaración de Aplicabilidad (SoA) se inicializa con los 93 controles del Anexo A (2022).
- Cuestionario guiado por cláusula (4 a 10) con ayuda, ejemplo, evidencia esperada y estados.
- Activos, evaluación de riesgos y motor que sugiere controles del Anexo A con su justificación.
- Cláusula 7 (`/soporte`), 8 (`/operacion`), 9 (`/desempeno`) y 10 (`/mejora`: no conformidades con causa raíz y verificación de eficacia, y mejora continua).
- Plan de acción (`/plan`) y evidencias (`/evidencias`).
- Tablero de indicadores (`/tablero`): KPI y gráficos generados con lo registrado.
- Exportación: SoA, riesgos, plan, evidencias y no conformidades (CSV) y proyecto completo (JSON).
- Acceso libre por defecto; clave compartida opcional con `APP_USER` y `APP_PASSWORD` (`src/middleware.ts`).

## Estructura
- `prisma/schema.prisma`: modelo de datos. `prisma/catalogo.ts`: catálogo editable (preguntas, amenazas, reglas); aplique cambios con `npm run db:seed`.
- `src/lib/motor.ts`: motor de asociación riesgo → controles y cálculos de nivel e indicadores.
- `src/app/p/[id]/*`: pantallas de cada proyecto. `src/components/charts.tsx`: gráficos del tablero.

## Pendiente
Autenticación por usuario y roles, exportación a Word/PDF, subida de archivos de evidencia.

## Aviso
Los nombres de los controles son descripciones propias en lenguaje claro. El texto oficial de ISO/IEC 27001 está protegido por derechos de autor y se obtiene con licencia de ISO.
