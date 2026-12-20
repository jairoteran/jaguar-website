# Revisión de privacidad y contratación de Jaguar

13 de diciembre de 2026. Revisión del código local; no certifica la configuración del despliegue ni sustituye la validación jurídica del negocio.

## Cambios realizados

- Servicios vuelve al estado de tres tarjetas iguales cuando el mouse sale. El teclado conserva su foco y el móvil permite abrir por toque.
- A petición del negocio, Google Maps vuelve a cargarse automáticamente al acercarse a Contacto, incluida la primera visita. Cerrar retira el iframe; no borra datos que Google ya recibió. No se persiste la elección. «Cómo llegar» sigue disponible. Esta configuración no es un mecanismo de consentimiento previo; revisar su base jurídica y los tratamientos del proveedor antes del lanzamiento definitivo.
- Privacidad usa el correo y WhatsApp reales. No se inventó la identidad del titular ni su domicilio.
- La demostración de reservas indica que no se introduzcan datos reales y evita enviar el formulario en ese modo, además del bloqueo existente del servidor.

## Inventario observado en el código

| Función | Datos / comportamiento | Situación |
| --- | --- | --- |
| Navegación | Peticiones al alojamiento, posibles registros técnicos | Confirmar proveedor, registros, región y conservación en producción |
| Animaciones y carrusel | Estado en memoria | Sin almacenamiento persistente de preferencias encontrado |
| Google Maps | Conexión automática con Google al acercarse a Contacto | Puede recibir IP e información del navegador; no se inventaría una lista fija de sus cookies |
| WhatsApp | Enlace externo, sin widget incrustado | Los mensajes posteriores se gestionan también fuera de esta web |
| Reservas habilitadas | Nombre, teléfono, correo, servicio, profesional, fecha y hora; correo de confirmación | API interna preparada; requiere ambas banderas de habilitación/configuración, base, sesión, origen público y SMTP. La futura integración externa aún no existe |
| Administración real | Clientes, historial de citas, asistencia, puntos y canjes | Acceso autenticado; sin política automática de borrado observada |
| Admin preview | Datos ficticios definidos en código | Mantener separado de datos reales; no usar como vía alternativa de acceso |
| Analítica / publicidad | GA4 opcional, apagado sin NEXT_PUBLIC_GA_ID y sin autorización expresa | Revisar cuenta, finalidad y transferencias antes de activarlo; no mide administración |

La cookie propia identificada es `jaguar-session`: sesión administrativa, ocho horas, HttpOnly, SameSite=Lax y Secure en producción. No se instala por abrir la portada.

## Información que debe completar el negocio

Identificar al responsable y su domicilio legal. Documentar finalidades, fundamento jurídico, conservación, destinatarios y derechos antes de recoger datos. Preparar un procedimiento de atención y de incidentes, no solo un texto público. Evaluar según los tratamientos si corresponde un delegado; no se ha determinado que Jaguar esté obligado. [LOPDP, arts. 12, 43, 46 y 48](https://www.gob.ec/sites/default/files/regulations/2025-01/01%20Ley%20Org%C3%A1nica%20de%20Protecci%C3%B3n%20de%20Datos%20Personales.pdf).

Preguntas pendientes:

1. ¿Quién es el titular legal, cuál es su RUC y su domicilio? ¿Quién atenderá el correo de derechos?
2. ¿Qué empresa proveerá las reservas y qué datos exige? ¿Dónde estarán alojamiento, base de datos, correo y copias de seguridad?
3. ¿Cuánto tiempo necesita Jaguar cada dato y por qué? Separar citas, fidelización, comunicaciones y obligaciones de facturación; definir borrado y copias.
4. ¿Habrá promociones por WhatsApp o correo? Mantener esa finalidad separada de reservar. El consentimiento no es la única base válida; escoger y documentar la que realmente corresponda. [Criterio de la SPDP](https://www.spdp.gob.ec/docs/proteccion-de-datos-personales/general/consentimiento/).
5. ¿Habrá clientes menores o datos de salud? El formulario actual no debe ampliarse con cédula, alergias u otros datos sin revisar necesidad y protección.

## Cookies y proveedores

La configuración actual carga Google automáticamente en Contacto por decisión del negocio. Se añadió un aviso explícito del mapa automático, preferencias persistentes durante 180 días y opciones «Solo esenciales», «Configurar» y «Mantener mapa». No es un bloqueo previo del mapa: para primera visita sigue activo por petición expresa del negocio. Documentar la base jurídica aplicable al mapa y verificar sus tecnologías en producción; cerrar el iframe no equivale a consentimiento previo. Si se incorporan píxeles o herramientas opcionales, implementar opciones previas y revocables según el tratamiento real, sin casillas premarcadas. La [política de la SPDP](https://www.spdp.gob.ec/politica-de-cookies/) distingue usos técnicos y no técnicos; no es por sí sola una norma universal para cualquier web.

Revisar contratos, instrucciones, subencargados y ubicación con cada proveedor. No asumir que toda relación con un proveedor extranjero es automáticamente la misma figura jurídica: determinar encargo o comunicación y garantías aplicables según la [normativa vigente publicada por SPDP](https://www.spdp.gob.ec/resoluciones/) y su [consulta sobre encargados en el exterior](https://www.spdp.gob.ec/docs/consultas-absueltas/2026-2/oficio-n-spdp-ird-2026-0300-o/).

## Reservas y membresías

Antes de permitir contratación, definir vigencia, renovación, cancelación, cambios de cita, inasistencias, reembolsos, días incluidos, límites de uso y beneficios. No se redactaron condiciones inventadas ni se activaron cobros. El precio total, impuestos y recargos deben conocerse antes de contratar; no basta mostrar un importe parcial. Revisar que el precio del último paso sea realmente final. [Defensa del Consumidor, arts. 9 y 19](https://www.produccion.gob.ec/wp-content/uploads/2025/03/LEY-ORGANICA-DE-DEFENSA-DEL-CONSUMIDOR_2022_02_11.pdf).

Confirmar los derechos de uso de fotografías, tipografías y marca, y autorizaciones de personas identificables. No presentar imágenes ilustrativas como fotografías reales del local.

La oferta menciona hookah/shisha. Confirmar composición y condiciones del servicio antes de mantenerlo como reclamo comercial: si incorpora tabaco, hay restricciones de promoción, consumo en espacios cerrados y venta a menores. Un aviso «+18» no resuelve por sí solo esas restricciones. [Ministerio de Salud: marco normativo de tabaco](https://www.salud.gob.ec/marco-normativo/).

## Seguridad: observado y pendiente

Hay validación de entradas, autenticación administrativa, contraseña derivada con scrypt, cookie protegida, cabeceras defensivas y verificación de origen en reservas. Esto no equivale a una auditoría completa.

Actualización técnica del 17 de diciembre: login y escritura de reservas incorporan límites persistentes en PostgreSQL, identificados mediante HMAC sin guardar la IP en claro. Los contadores vencen en 15 minutos para login y una hora para reservas; los registros vencidos se limpian al procesar nuevos intentos. Validar su funcionamiento en la VPS. Se añadieron despliegue privado, separación de permisos y generación de secretos.

Antes de abrir reservas reales siguen pendientes copias cifradas externas y prueba de recuperación, procedimiento de incidentes y atención de derechos, proveedores y plazos de los datos de clientes. La CSP permite scripts/estilos inline; revisar su endurecimiento y compatibilidad con el proveedor definitivo. Verificar HTTPS y cabeceras en el dominio publicado. No hay borrado programado de clientes ni tramitación automática de derechos implementados.

## Cambios de preparación técnica

Se incorporaron páginas de condiciones, información legal y accesibilidad como borradores; enlaces junto al formulario; preferencias de mapa/analítica; honeypot en reservas y metadatos públicos. La preferencia se guarda en localStorage con la clave `jaguar-privacy-v1`, sin identificador personal, durante 180 días. GA4 no se conecta sin identificador y autorización expresa; al revocar se usa la propiedad de desactivación de Google y se intentan borrar cookies propias de GA. Esto no borra datos ya enviados ni tecnologías de terceros. Revisar la configuración de la cuenta, desactivar la medición mejorada automática (incluidos formularios, enlaces e historial; las visitas se envían desde el código) y confirmar base jurídica del mapa antes de producción. [Desactivación de Google Analytics](https://developers.google.com/tag-platform/security/guides/privacy).

## Alcance de esta revisión

Los textos públicos siguen señalando los datos empresariales pendientes. No declarar «cumplimiento total» ni habilitar reservas solo porque existan esas páginas. Completar los datos anteriores y validar la documentación y la operación con asesoría ecuatoriana antes de recoger datos reales o vender membresías.
