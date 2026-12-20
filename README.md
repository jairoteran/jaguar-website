# Jaguar Society Studio

Next.js 16, React, TypeScript y PostgreSQL/Prisma. Web pública, servicios, cinco membresías, contacto y administración. La futura conexión al sistema externo de reservas del negocio todavía no existe.

## Desarrollo local

Node.js 22 o 24 LTS y npm. La portada funciona sin base de datos; reservas desactivadas por defecto.

```sh
npm ci
npm run db:generate
npm run dev
```

Abrir http://127.0.0.1:3000. Demo con datos ficticios en `/admin/preview`; en producción requiere `ADMIN_PREVIEW_ENABLED=true`. `/admin` siempre exige autenticación.

## VPS Linux

[Guía de instalación, actualización y recuperación](docs/despliegue-vps.md). Docker Compose v2, Caddy para HTTPS y PostgreSQL privado.

```sh
node scripts/configure-vps.mjs tu-dominio.com correo@tu-dominio.com
docker compose --env-file .env.vps up -d --build --wait
```

Estos comandos son para una base nueva, con dominio, Docker y DNS ya configurados. Leer la guía antes de ejecutarlos. `.env.vps` contiene secretos, está excluido de Git/Docker y nunca se sobrescribe automáticamente. No usar `db push`, `migrate reset` ni eliminar volúmenes para actualizar producción.

## Configuración

- Datos públicos y servicios: `src/lib/catalog.ts`.
- Membresías: `src/lib/memberships.ts`. No hay cobros ni suscripciones automáticas.
- Horarios únicos: `src/lib/schedule.ts`, lunes–jueves 09:30–19:30, viernes–sábado 10:00–20:00, zona America/Guayaquil.
- Las variables `NEXT_PUBLIC_*` se fijan al compilar. Docker usa los datos públicos actuales del catálogo; editar y reconstruir para cambiarlos. Los secretos del servidor se leen en ejecución.
- Reservas: se necesitan ambas banderas `BOOKINGS_ENABLED=true` y `BOOKING_CONFIGURATION_READY=true`, además de dominio HTTPS, sesión, base de datos y SMTP validados. Mientras falten siguen en demostración.
- El seed sincroniza servicios/profesionales; no crea clientes ni modifica contraseñas. El alta administrativa es un comando separado.
- La aplicación usa una cuenta PostgreSQL sin permisos de creación de esquema. La cuenta del propietario solo se entrega al servicio de migración.
- Login y reservas tienen límites persistentes. `TRUST_PROXY=true` solo detrás del Caddy incluido; la aplicación no debe exponer su puerto. La cabecera de IP se sobrescribe en el proxy.

## Comprobaciones

```sh
npm test
npm run lint
npm run typecheck
npm run build
npm audit --omit=dev
```

`/api/health` devuelve estado genérico y comprueba PostgreSQL si está configurado. Cookie administrativa HttpOnly, Secure en producción, SameSite=Lax y ocho horas. Cabeceras defensivas, caché desactivada para administración/API y CSP con recursos locales; scripts y estilos inline siguen permitidos por la implementación actual, sin atribuirle protección mediante nonces.

La imagen standalone ejecuta Node sin privilegios y solo Caddy publica puertos. Las migraciones se aplican antes del arranque. Hay script de backup y guía de restauración aislada.

## Pendientes antes de publicar

Completar [los datos legales](docs/revision-legal.md), condiciones de reservas/membresías y conservación. Confirmar licencia web comercial de Meganté o sustituirla; el archivo aportado indica uso personal. Raleway incluye su licencia en `public/licenses/`.

La preparación técnica no acredita cumplimiento legal. No se ha ejecutado un despliegue remoto ni la prueba integral de Docker/PostgreSQL/SMTP/certificados en este equipo; Docker no está disponible. Esa validación final se hace en la VPS elegida.

[Lista de preparación y pendientes de lanzamiento](docs/lista-produccion.md).

SEO usa `APP_ORIGIN` durante la compilación y la ejecución; reconstruir al cambiar el dominio. Analítica opcional mediante `NEXT_PUBLIC_GA_ID`, vacío por defecto y con autorización previa.
