# Despliegue

La aplicación necesita Node.js y PostgreSQL. Las dos rutas siguientes funcionan; elija una.

## Acceso
- Por ahora el acceso es libre: **quien tenga el enlace entra y ve los mismos proyectos**. No hay usuarios ni separación entre empresas.
- No cargue información real de clientes mientras esté así.
- Para activar una clave compartida, defina `APP_USER` y `APP_PASSWORD` en las variables de entorno. Sin ellas no se pide nada.
- Haga copias de seguridad periódicas de la base de datos.

## Opción A: Vercel + Neon
1. En Neon cree un proyecto y copie dos cadenas de conexión: la **con pool** (`DATABASE_URL`) y la **directa** (`DIRECT_URL`).
2. En su equipo: copie `.env.example` a `.env`, pegue ambas cadenas y ejecute `npm install` y `npm run setup`. Esto crea las tablas y carga el catálogo (93 controles, preguntas y reglas). Se hace una sola vez.
3. Suba el proyecto a un repositorio de GitHub e impórtelo en Vercel.
4. En Vercel agregue las variables `DATABASE_URL` y `DIRECT_URL`, y despliegue.
5. Cuando cambie el esquema, ejecute `npm run db:push` con las variables de producción. Cuando cambie el catálogo, `npm run db:seed`.

## Opción B: Render (aplicación y base en un solo paso)
1. Suba el proyecto a GitHub.
2. En Render elija New > Blueprint y seleccione el repositorio. Lee `render.yaml`, crea la base y la aplicación, y en cada despliegue ejecuta `prisma db push` y carga el catálogo.
3. Al terminar, Render le da la dirección pública de la aplicación.

## Desarrollo local
```bash
docker compose up -d
npm install
npm run setup
npm run dev
```
