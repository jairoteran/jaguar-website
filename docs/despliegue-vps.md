# Desplegar Jaguar en una VPS

17 de diciembre de 2026. Base preparada para Linux, Docker Compose v2, una instancia de Next.js y PostgreSQL 17. La prueba integral de contenedores y certificados está pendiente de la VPS: Docker no está instalado en el equipo de desarrollo. El workflow `production-check.yml` probará el build Linux, migraciones y salud de la base/aplicación cuando se suba a GitHub; aún no se ha ejecutado remotamente. No solicita certificados en CI.

## Preparación

Instalar Docker Engine y el plugin oficial Compose v2 en una distribución mantenida. Como referencia inicial para compilar en el servidor, 2 CPU y 4 GB RAM; medir el consumo real. Mantener el sistema actualizado, SSH por clave, firewall y alertas de disco.

Apuntar el registro A del dominio a la VPS. Añadir AAAA solo si IPv6 funciona. Abrir 80/TCP, 443/TCP y opcionalmente 443/UDP, conservando SSH antes de activar el firewall. No abrir 3000 ni 5432. Si existe otro proxy en 80/443, adaptar esta configuración primero.

El Caddy incluido es el extremo directo. Si después se añade Cloudflare/CDN o balanceador, revisar los proxies confiables y la IP real; no confiar en cabeceras arbitrarias del visitante.

## Instalación nueva

```sh
git clone https://github.com/jairoteran/jaguar-website.git
cd jaguar-website
node scripts/configure-vps.mjs tu-dominio.com correo@tu-dominio.com
chmod 600 .env.vps
docker compose --env-file .env.vps up -d --build --wait
docker compose --env-file .env.vps ps
```

El generador requiere Node 22/24, crea secretos aleatorios y nunca sobrescribe `.env.vps`. Si no se instala Node en el host:

```sh
docker run --rm --user "$(id -u):$(id -g)" -v "$PWD:/work" -w /work node:22-bookworm-slim node scripts/configure-vps.mjs tu-dominio.com correo@tu-dominio.com
```

PostgreSQL inicializa un volumen persistente y una cuenta `jaguar_app` sin permisos DDL. `migrate` usa el propietario para aplicar migraciones antes de arrancar la web. Caddy espera la salud de la aplicación y obtiene/renueva HTTPS para el dominio. Solo el proxy publica puertos.

No copiar `node_modules` ni el standalone de Windows a Linux: construir dentro de Docker genera el motor Prisma correcto. Si falta memoria, compilar en Linux/CI y distribuir mediante un registro privado.

No compartir `.env.vps` ni la salida expandida de `docker compose config`. Mantenerlo fuera de Git y del contexto de build. Cambiar datos públicos en el catálogo y reconstruir; no usar secretos como argumentos de construcción ni variables `NEXT_PUBLIC_*`.

## Crear administrador

Ejecutar desde Bash para no dejar la contraseña en el historial:

```sh
read -r -p 'Usuario administrador: ' ADMIN_USERNAME
read -r -s -p 'Contraseña (mínimo 16 caracteres): ' ADMIN_PASSWORD
printf '\n'
export ADMIN_USERNAME ADMIN_PASSWORD
docker compose --env-file .env.vps run --rm -e ADMIN_USERNAME -e ADMIN_PASSWORD migrate npm run admin:create
unset ADMIN_USERNAME ADMIN_PASSWORD
```

El comando solo crea usuarios nuevos; no cambia una contraseña existente. No conservar credenciales de alta en `.env.vps`. Abrir `/admin/login`, probar acceso y cierre de sesión, y comprobar que `/admin` rechaza el acceso sin sesión.

La demo pública está desactivada por defecto. Si se necesita presentar datos ficticios, definir `ADMIN_PREVIEW_ENABLED=true` y recrear la aplicación; no conecta esos datos a clientes reales.

## Agenda de Medicloud

Configura MEDICLOUD_API_KEY en .env.vps, solo en el servidor. Con la clave presente, Medicloud tiene prioridad. Mantén ambas opciones de la agenda local en false. Una clave con prefijo js_test_ permite probar el formulario con datos ficticios. Verifica el aviso de prueba, los dos profesionales y los turnos antes de probar. Una clave válida de producción permite guardar citas reales aunque la agenda local esté desactivada. Reemplaza la clave únicamente tras completar la revisión de privacidad y condiciones. Aplica cada cambio con:

```sh
docker compose --env-file .env.vps up -d --no-deps --force-recreate app
```

Comprueba el dominio HTTPS y APP_ORIGIN. Verifica con el estudio una primera cita autorizada y su referencia en Medicloud. La web consulta disponibilidad sin caché, comprueba el precio antes del envío y conserva la clave de reintento mientras sigan abiertos el formulario y los mismos datos. Ante una respuesta incierta, verifica en el portal antes de crear otra cita. Para volver a pruebas, restaura la clave de prueba y recrea app. El panel local y el SMTP local quedan fuera del flujo de Medicloud.

Para compartir VPS con Balam, configura un único Caddy para ambos dominios. Los dos archivos Compose por defecto publican 80 y 443. Separa las redes de las bases de datos y usa nombres de servicio distintos para las dos aplicaciones en la red del proxy. Conserva la cabecera de IP de cada proyecto.

## Agenda local opcional sin MEDICLOUD_API_KEY

Reemplazar los profesionales genéricos por los reales en `src/lib/catalog.ts`. Para sincronizar servicios y profesionales explícitamente:

```sh
docker compose --env-file .env.vps run --rm migrate npm run db:seed
```

El seed no crea clientes ni administradores y no modifica contraseñas. No se ejecuta automáticamente en cada arranque.

Mantener `BOOKINGS_ENABLED=false` y `BOOKING_CONFIGURATION_READY=false` hasta validar catálogo, horarios, profesionales, precios finales, cancelaciones, identidad legal, conservación y proveedores.

Configurar SMTP transaccional con remitente verificado y SPF/DKIM/DMARC: host, puerto 465 o 587, usuario, contraseña y remitente. Se exige TLS. Comprobar que el proveedor de VPS permite las conexiones salientes. No usar una contraseña personal de correo.

Después de la validación, activar ambas banderas y recrear:

```sh
docker compose --env-file .env.vps up -d app
```

Probar el flujo completo, correo y dos intentos simultáneos sobre el mismo horario con datos ficticios. Si falla, devolver ambas banderas a `false`. La variable de configuración no sustituye la revisión legal o funcional.

## Base de datos existente

No inicializar ni borrar volúmenes que contengan datos. Crear y probar un respaldo antes de modificar. Para una base creada con `db push`, comparar el esquema con `prisma/migrations/202612170001_initial/migration.sql` y preparar una línea base de Prisma.

Solo si coincide exactamente, marcar la primera migración con `prisma migrate resolve --applied 202612170001_initial` usando la conexión del propietario. Después `prisma migrate deploy` aplica la segunda, que crea el límite persistente. Si faltan estados de reserva o hay diferencias, resolverlas explícitamente; no marcar la migración por aproximación. Configurar también el usuario de aplicación y sus permisos. Nunca usar `migrate reset` en producción.

## Copias y restauración

```sh
sh scripts/backup.sh
```

El script genera un dump PostgreSQL con permisos restrictivos en `backups/`, renombrándolo solo al terminar correctamente. Programarlo con ruta absoluta en cron y vigilar su resultado. Copiarlo cifrado fuera de la VPS. Un volumen no es una copia de seguridad. Acordar retención/borrado y proteger también `.env.vps` y los volúmenes de certificados.

Practicar recuperación en un entorno aislado. Crear antes una base **vacía y separada**, por ejemplo `jaguar_restore_test`; nunca restaurar esta prueba sobre la base activa:

```sh
docker compose --env-file .env.vps exec -T db sh -c 'pg_restore --exit-on-error --no-owner --no-acl -U "$POSTGRES_USER" -d jaguar_restore_test' < backups/ARCHIVO.dump
```

Revisar recuentos, historial y acceso desde una instancia aislada. No usar `--clean` sobre producción. Una copia se considera verificada después de probar su restauración.

## Actualizaciones y rollback

Conservar el commit actual y etiquetar la imagen antes de reconstruir: `docker image tag jaguar-web:local jaguar-web:rollback`.

```sh
sh scripts/backup.sh
git pull --ff-only
docker compose --env-file .env.vps build app migrate
docker compose --env-file .env.vps run --rm migrate
docker compose --env-file .env.vps up -d --wait
```

La imagen anterior puede volver a etiquetarse como `jaguar-web:local` y recrearse `app` con `--no-build`, siempre que las migraciones sean compatibles. Volver al código anterior no revierte el esquema. Para cambios incompatibles, preparar y probar la recuperación antes de actualizar.

No ejecutar `docker compose down -v`: elimina datos persistentes. Actualizar periódicamente las imágenes base y repetir pruebas; no cambiar la versión mayor de PostgreSQL sin un plan específico. Las etiquetas fijan ramas mayores, no digests inmutables.

## Validación de lanzamiento

- HTTP redirige a HTTPS y el certificado pertenece al dominio.
- `/api/health` responde `{"status":"ok"}` desde Internet y el contenedor está saludable.
- App y PostgreSQL no tienen puertos públicos; `/admin` exige sesión y la demo devuelve 404 si está apagada.
- Reservas responden 503 mientras están deshabilitadas; no se envían datos personales desde la demostración.
- Probar móvil, fotos, fuentes, ventanas y contacto con las cabeceras activas. Revisar cookies y conexiones del dominio final: Google Maps carga automáticamente y conecta a Google.
- Ejecutar `npm test`, `npm run lint`, `npm run typecheck`, `npm run build`, `npm audit --omit=dev`.
- Vigilar disponibilidad externa, correo, disco y certificados. Logs Docker con rotación; no registrar formularios ni secretos.
- Completar identidad/avisos legales, condiciones y retención, y confirmar licencia web comercial de Meganté o sustituirla. El archivo actual indica uso personal.

Referencias: [Next.js](https://nextjs.org/docs/app/guides/self-hosting), [HTTPS de Caddy](https://caddyserver.com/docs/automatic-https), [Prisma Migrate v6](https://www.prisma.io/docs/orm/v6/prisma-client/deployment/deploy-database-changes-with-prisma-migrate).

## Dos páginas en la misma VPS

Jaguar y Balam deben compartir un único proxy de entrada en 80/443, con un bloque de dominio para cada aplicación. No arrancar dos Caddy independientes publicando esos mismos puertos. El compose incluido sirve Jaguar de forma independiente; antes de combinar ambos proyectos, adaptar el proxy y conectar cada aplicación a una red privada con un nombre distinto, manteniendo PostgreSQL sin puertos públicos. El proxy que sirva Jaguar debe sobrescribir X-Jaguar-Client-IP como hace deploy/Caddyfile. Mantener secretos, bases, volúmenes y backups separados. La configuración conjunta depende de los dos dominios y del despliegue final de Balam, aún no definidos.

SEO y analítica: APP_ORIGIN también se pasa al build para los metadatos. NEXT_PUBLIC_GA_ID es un identificador público opcional, vacío por defecto; añadirlo a .env.vps y reconstruir cuando la cuenta y sus avisos estén aprobados. Ver lista-produccion.md.
