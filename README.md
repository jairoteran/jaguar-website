# Jaguar Society Studio

## Dirección visual revisada

La propuesta pública activa está en `src/components/landing-v2.tsx` y `src/app/redesign.css`. Usa blanco, negro y grises neutros; portada asimétrica con el símbolo del jaguar, servicios en formato de carta, fotografía monocromática y secciones claras/oscuras. La versión previa se conserva en `landing.tsx` como referencia.

`src/app/booking-enhancements.css` añade una franja de movimiento continuo con separación uniforme y soporte de reducción de movimiento, un acceso flotante a WhatsApp y un panel de reservas compacto. WhatsApp usa `NEXT_PUBLIC_BUSINESS_PHONE`; sin número, abre WhatsApp con el mensaje preparado para elegir destinatario. No se envía ningún mensaje automáticamente.

`src/components/booking-calendar.tsx` reemplaza el selector nativo de fecha: mes visible, navegación entre meses, fechas pasadas y días cerrados deshabilitados según `schedule.days`, selección por teclado con flechas y confirmación con Enter/Espacio. Las funciones de calendario están en `src/lib/calendar.ts`. El paso de datos conserva los campos al volver a pasos anteriores y usa una cuadrícula compacta en escritorio.

El símbolo representa medio rostro de un jaguar: manchas separadas, un ojo protagonista y contornos construidos con espacio negativo. La composición asimétrica y el contraste alto trasladan esa identidad a la página. El nombre utiliza las imágenes de marca, en lugar de reconstruirlo con texto HTML.

Los PNG descargables están en `output/logos-png/` y `output/Jaguar-logos-PNG.zip`. Las seis variantes originales se convirtieron directamente desde los JPG, conservando sus fondos y lienzos. `jaguar-logo-transparente.png` es una extracción con ImageGen, revisada visualmente, con canal alfa; puede presentar diferencias mínimas respecto al archivo maestro. Para impresión o precisión vectorial, usar el original editable cuando esté disponible. La extracción descartada con resplandor no se utiliza en el proyecto.

Versión básica en Next.js App Router, TypeScript, Tailwind CSS, componentes de estilo shadcn/ui, PostgreSQL, Prisma y Zod. Proyecto local: no se ha publicado.

## Ejecutar

El panel de demostración está disponible en `/admin/preview`, también en producción. Usa únicamente registros ficticios; sus cambios viven en la vista y se reinician al recargar. No requiere iniciar sesión ni conectar una base de datos. El acceso real en `/admin` conserva la autenticación y sus acciones protegidas. La demo está marcada para no indexarse y se puede abrir desde `/admin/login`.

Requiere Node.js 20.9 o posterior, npm y PostgreSQL.

```sh
npm install
npm run db:generate
npm run dev
```

Abre http://127.0.0.1:3000. Sin `DATABASE_URL`, la landing funciona en vista previa con catálogo y disponibilidad de muestra. La confirmación de reservas está deshabilitada y no simula un registro exitoso.

En el entorno actual, `npm` no está en el PATH. Se preparó una copia temporal del CLI oficial. Mientras exista esa carpeta, puedes iniciar la vista previa desde PowerShell con:

```powershell
node "$env:TEMP\jaguar-npm\package\bin\npm-cli.js" run dev
```

Para una instalación permanente, instala Node.js con npm y utiliza los comandos habituales anteriores.

## Preparar base de datos

1. Crea una base PostgreSQL llamada `jaguar`.
2. Copia `.env.example` a `.env` y completa los valores.
3. Define una contraseña administrativa fuerte y un `SESSION_SECRET` aleatorio de al menos 32 caracteres.
4. Ejecuta:

```sh
npm run db:generate
npm run db:push
npm run db:seed
```

El seed carga servicios, profesionales y administrador. Usa datos de muestra: reemplaza nombres, precios y servicios en `src/lib/catalog.ts` antes de cargar la agenda real. Al repetir el seed se actualizan esos registros y la contraseña administrativa. Los horarios se configuran exclusivamente en `src/lib/schedule.ts`; referencia inicial: lunes a sábado, 10:00–19:00, intervalos de 30 minutos. Se consideran la duración de cada servicio y los solapamientos. La zona horaria del negocio es `America/Guayaquil`.

## Variables

Consulta `.env.example` para la lista completa.

- `DATABASE_URL`: conexión PostgreSQL, solo servidor.
- `SESSION_SECRET`: firma de sesión administrativa, solo servidor.
- `ADMIN_USERNAME`, `ADMIN_PASSWORD`: credenciales usadas por el seed; la contraseña se guarda con scrypt y sal aleatoria.
- `SMTP_HOST`, `SMTP_PORT`, `SMTP_USER`, `SMTP_PASSWORD`, `SMTP_FROM`: proveedor transaccional y remitente corporativo verificado. Puerto 465 usa TLS; 587 usa STARTTLS. Configura SPF/DKIM en tu proveedor.
- `NEXT_PUBLIC_BUSINESS_ADDRESS`, `NEXT_PUBLIC_BUSINESS_PHONE`, `NEXT_PUBLIC_BUSINESS_EMAIL`, `NEXT_PUBLIC_INSTAGRAM_URL`: información pública real. El teléfono de WhatsApp debe incluir código de país. Sin estos valores, contacto muestra ejemplos identificados (dirección, teléfono y correo ficticios). Los ejemplos de teléfono/correo no generan enlaces de llamada o envío. Reinicia/recompila tras cambiarlos.
- `NEXT_PUBLIC_MAP_QUERY`: dirección o coordenadas para centrar el mapa de Google Maps. Si falta, usa la dirección configurada; si tampoco existe, muestra Guayaquil como mapa de referencia, identificado como ejemplo.
- `LOYALTY_POINTS_PER_VISIT`, `LOYALTY_REWARD_THRESHOLD`, `LOYALTY_REWARD_LABEL`: puntos por visita, umbral y nombre de recompensa. Usa enteros positivos. El método inicial de ejemplo es 5 puntos por visita completada y un corte de cortesía por 50 puntos (10 visitas). La explicación pública y el panel leen la misma configuración. Está pendiente de acuerdo con el negocio; reservar no suma puntos y canjear descuenta el umbral.

## Comportamiento

- Reserva: servicio, profesional, fecha/hora y datos. Validación Zod en servidor, transacción serializable y comprobación de solapamientos. No acepta horarios pasados.
- Confirmación visual y una plantilla principal de correo. Si SMTP falla, la reserva permanece guardada y se comunica al cliente que el correo no se envió. No hay recordatorios ni campañas.
- `/admin/login`: acceso con usuario/contraseña, cookie HttpOnly, SameSite y duración de ocho horas. El proceso limita intentos de acceso; en despliegues con varias instancias debe trasladarse ese límite a almacenamiento compartido. HTTPS requerido en producción.
- `/admin`: reservas del día, filtro por fecha y datos del cliente. Fidelidad: completar visita, ajuste manual con motivo, progreso y registro de recompensa. Registrar una visita dos veces no duplica puntos. Canjear recompensa descuenta el umbral configurado.
- No incluye modificación/cancelación de reservas, CRUD de servicios/profesionales, ecommerce, pagos, reportes ni otras funciones excluidas.
- Animaciones con CSS e Intersection Observer; navegación por anchors, menú móvil, estados de selección/carga/error/éxito. Respeta `prefers-reduced-motion`.

## Validación y producción

```sh
npm run lint
npm run typecheck
npm run build
npm start
```

Antes de habilitar el negocio, sustituye el catálogo de muestra, dirección, horario, contacto y perfiles; configura PostgreSQL y SMTP y verifica una reserva y su correo con esos servicios reales.

## Archivos

- `src/app/page.tsx`, `layout.tsx`, `globals.css`: entrada pública, metadatos y diseño responsive.
- `src/components/landing.tsx`, `booking-form.tsx`, `ui/button.tsx`: experiencia pública, reservas y botón reutilizable.
- `src/app/api/{catalog,availability,bookings}/route.ts`: catálogo, disponibilidad y registro.
- `src/app/admin/`: acceso y administración limitada.
- `src/lib/`: catálogo, horarios, Prisma, autenticación, correo y utilidades.
- `prisma/schema.prisma`, `prisma/seed.ts`: modelos y datos iniciales.
- `public/brand/`: identidad suministrada, recortada y optimizada para web sin redibujar el logo.
- `public/images/`: fotografías editoriales de referencia de Unsplash; no representan al equipo ni al local real. Sustituir por fotografías del estudio cuando estén disponibles.
- Configuración: `package.json`, lockfile, `tsconfig.json`, `postcss.config.mjs`, `eslint.config.mjs`, `components.json`, `.env.example`, `.gitignore`.

Las fotografías de referencia se obtuvieron de `images.unsplash.com`, identificadores `photo-1503951914875-452162b0f3f1` y `photo-1621605815971-fbc98d665033`.

## Introducción de marca

La bienvenida se reproduce automáticamente al abrir / o /#inicio: jaguar con el nombre debajo, seguido de un desplazamiento del mismo símbolo hacia su posición central en la portada de Inicio mientras se revela la portada, en unos 4 segundos. No depende del scroll ni añade espacio vertical a la página. Mientras se reproduce, el desplazamiento queda temporalmente deshabilitado y el contenido de fondo no recibe foco. Al terminar, se restaura el scroll libre y la dirección queda en /#inicio. Incluye Saltar introducción; con movimiento reducido se omite. Los enlaces directos a otras secciones también omiten la entrada.

Implementación: src/components/brand-intro.tsx y src/app/brand-intro.css. WhatsApp usa un acceso circular monocromo con etiqueta al enfocar o pasar el cursor.
Copia previa a la transición conectada: ../jaguar-web-basic-backups/antes-transicion-conectada-20261123-145008.zip. Contiene fuentes, recursos y configuración del proyecto; excluye dependencias, compilaciones, salidas y credenciales locales.

El recorrido usa una curva con aceleración y desaceleración suaves. La portada se revela en el tramo final. El fondo de la raíz iguala el color de bienvenida mientras el scroll está bloqueado, y una máscara CSS elimina los bordes defectuosos del PNG original sin modificar el archivo de marca.

La versión del 23 de noviembre usaba un único fondo oscuro continuo con la bienvenida: jaguar central arriba, mensaje y reserva debajo, y encabezado oscuro mientras Inicio esté activo. Estilos: src/app/home-unified.css. Copia previa: ../jaguar-web-basic-backups/antes-inicio-unificado-20261123-150140.zip.

## Servicios y agenda integrada

El recorrido público es Inicio, Servicios, Experiencia, Fidelidad y Contacto. Se eliminan las secciones independientes de Reservas y de perfiles provisionales del equipo. Elegir servicio abre el mismo diálogo de agenda que Agendar, con el servicio preseleccionado y el paso Profesional activo. Agendar empieza por Servicio. El diálogo permite cambiar la selección, conserva los pasos existentes, atrapa el foco de forma nativa, se cierra con Escape o su botón y devuelve el foco al origen. La agenda de muestra continúa sin registrar reservas reales.

Archivos: src/components/booking-dialog.tsx, booking-form.tsx, landing-v2.tsx y src/app/booking-dialog.css. Copia previa: ../jaguar-web-basic-backups/antes-reserva-integrada-20261123-151522.zip.


En Servicios, cada fila completa abre la agenda. El hover y el foco resaltan la fila; no queda ninguna marca de selección persistente al cerrar el diálogo. No hay botones de texto separados dentro de las filas; el control completo es accesible con teclado y anuncia el servicio que se agenda.


## Panel administrativo

- `/admin`: panel protegido con resumen por fecha, agenda con filtros de cliente/servicio, estado y profesional, fichas de clientes y gestión de fidelidad.
- `/admin/login`: acceso con usuario y contraseña existentes. Requiere `DATABASE_URL`, `SESSION_SECRET` y el administrador creado con el seed documentado.
- `/admin/preview`: vista interactiva disponible únicamente en desarrollo. Usa datos ficticios en memoria del navegador; permite probar visitas, ajustes y canjes sin guardar datos ni enviar correos. Restablecer recupera los ejemplos iniciales. En producción devuelve 404.
- Completar una visita suma puntos una sola vez y no permite completar fechas futuras. Los ajustes requieren motivo y no permiten saldos negativos. El canje descuenta los puntos y registra recompensa y movimiento en la misma transacción.
- Los indicadores muestran reservas, pendientes, visitas completadas y valor de los servicios agendados; este último no representa cobros.
- Conserva la configuración de puntos y recompensas de `src/lib/loyalty.ts`. Los estilos del panel están delimitados a sus componentes en `src/app/admin/admin.css`.

Copia anterior al dashboard: `../jaguar-web-basic-backups/antes-dashboard-admin-20261123-161114.zip`.

Las citas distinguen Pendiente, Completada, No asistió y Cancelada. En la agenda, Más opciones permite registrar inasistencia o cancelación únicamente para citas pendientes. No se suman puntos y el estado permanece en Citas recientes del cliente (últimas 10 citas). Las inasistencias solo pueden registrarse para hoy o fechas pasadas. No se modifican visitas ya completadas.
Para una base existente, ejecutar `prisma/upgrade-booking-status.sql` antes del despliegue; conserva las visitas completadas y sus puntos. Para una base nueva, `prisma db push` crea el esquema actualizado. La vista de ejemplo permite probar los estados sin base de datos.

## Actualización de la reunión del 25 de noviembre de 2026

La animación de bienvenida y su llegada a Inicio usan ahora el mismo fondo claro (#f7f7f7), con el símbolo y el nombre de Jaguar en oscuro. Se conserva la duración, el desplazamiento del jaguar y el final en Inicio. El encabezado, los textos y los botones de Inicio siguen la misma paleta para evitar un salto de color. Los logos de bienvenida y encabezado se sirven directamente desde los recursos de marca.

Las reservas se conectarán en una etapa futura al sistema que ya utiliza el estudio. Queda pendiente identificar el proveedor, conocer su API o enlace de agenda y confirmar permisos de acceso, disponibilidad y confirmaciones. La agenda actual sigue siendo una demostración; no se presenta como una integración ya realizada. Antes de activar registros reales, decidir qué sistema será la fuente de disponibilidad y reservas para evitar agendas duplicadas.

Copia de la versión anterior: ../jaguar-web-basic-backups/antes-inicio-claro-20261125.zip.

## Diseño y privacidad — 25 de noviembre de 2026

Inicio mantiene el fondo claro y amplía un 12 % el símbolo. Servicios y Fidelidad usan fondo oscuro; Experiencia y Contacto, claro. Experiencia adapta su altura al espacio visible bajo el menú en escritorio, con los tres puntos en columnas desde 1200 px. En móvil el contenido fluye sin recortes ni desplazamiento forzado. Los ajustes están en `src/app/section-balance.css`.

El mapa se conecta a Google únicamente después de pulsar Cargar mapa y se puede cerrar. Esta elección no se guarda: cada visita empieza sin mapa. No se incluyen analítica ni píxeles publicitarios, por lo que no se ha añadido un banner genérico que simule consentimiento. `/privacidad` y `/cookies` explican la configuración real y están marcadas como borradores no indexables. La cookie administrativa `jaguar-session` es técnica, dura ocho horas y se configura HttpOnly, SameSite=Lax y Secure en producción.

`next.config.ts` añade nosniff, protección frente a incrustación, restricciones de permisos, política de referente y una CSP básica para objetos, formularios, marcos y base URI. HSTS solo se emite en producción y requiere servir la web mediante HTTPS. La CSP todavía no limita scripts mediante nonces; debe ajustarse y probarse con la integración definitiva, sin añadir dominios de forma indiscriminada. Se rechazan sesiones con vencimiento malformado o expirado.

Las rutas de agenda pública requieren `BOOKINGS_ENABLED=true` además de base de datos. El valor por defecto es deshabilitado, incluso si se configura la base para usar el panel. No activar la agenda interna si el sistema del estudio será la fuente de reservas. El endpoint de escritura también comprueba origen cuando se proporciona y exige JSON. Estas comprobaciones no sustituyen protección contra abuso.

Antes del lanzamiento: confirmar razón social/responsable, domicilio y contacto de privacidad; proveedor y contrato de alojamiento/reservas, transferencias y conservación; actualizar el aviso legal, habilitar HTTPS, backups con restauración comprobada, secretos aleatorios y control de acceso. El límite de intentos de login actual vive en memoria de un proceso: para producción hace falta un límite persistente compartido o protección equivalente del alojamiento, también para las reservas cuando se habiliten. Definir atención de derechos, borrado/retención e incidentes. Esta preparación técnica no equivale a una auditoría completa ni certifica cumplimiento legal.


El menú incluye Inicio. Servicios ocupa al menos el alto visible bajo el encabezado. Experiencia utiliza un botón negro con calendario para abrir la agenda. El pie agrupa marca, enlaces legales y descripción sobre copyright, con distribuciones adaptadas a escritorio, ventanas estrechas y móvil. La franja no muestra botón de pausa; conserva el movimiento reducido del sistema y la pausa al pasar el cursor. Los avisos de muestra se retiraron del contenido editorial; la agenda conserva el aviso de que todavía no admite confirmaciones reales.

## Oferta del estudio — 6 de diciembre de 2026

El catálogo público y la agenda de demostración usan los servicios del documento facilitado por el estudio: Corte Jaguar ($10, 30 min), Corte Signature ($13, 30 min, duración confirmada por el usuario) y Experiencia Jaguar VIP ($16, 45 min). Las descripciones detallan los servicios y bebidas incluidos. Se conservan los identificadores `corte` y `completo`; `signature` sustituye la oferta pública de barba independiente. La API de catálogo filtra los identificadores vigentes para no volver a publicar servicios retirados que permanezcan en la base por su historial. No se ha ejecutado ninguna actualización de base de datos; para un entorno con agenda interna habilitada, sincronizar los servicios mediante el seed antes de publicar esta oferta.

La sección pública y el menú Membresías sustituyen el ejemplo de puntos: Jaguar Essential 1 ($17,99/mes, 2 cortes), Essential 2 ($24,99/mes, 3 cortes), Black ($30/mes, cortes ilimitados de lunes a jueves) y Society ($44,90/mes, cortes VIP ilimitados de lunes a sábado). `src/lib/memberships.ts` concentra los precios, límites y beneficios. `src/components/memberships-section.tsx` muestra las tarjetas y abre todos los beneficios en una ventana modal accesible, sin ampliar las tarjetas. Los botones preparan una consulta por WhatsApp sobre cada plan; no envían mensajes automáticamente, no cobran ni crean suscripciones.

El documento no define acumulación de cortes, renovación, cancelación, forma de pago, vigencia de los beneficios de cumpleaños ni condiciones detalladas del descuento de Balam. No se han inventado estas condiciones. El panel mantiene sus funciones de puntos existentes; no se ha presentado como si ya administrase membresías o facturación recurrente. Los nombres, duraciones y precios de los servicios en el panel de demostración se actualizan automáticamente desde el catálogo compartido.
