# Preparación de Jaguar para producción

## Implementado

- Despliegue Linux con Docker, PostgreSQL privado, migraciones, usuario de aplicación sin permisos de crear tablas y Caddy para HTTPS automático. Ver despliegue-vps.md.
- Secretos fuera de los archivos públicos; generación de configuración y validación de arranque. Panel de demostración desactivado en producción por defecto.
- Cabeceras defensivas, límites de intentos persistentes, validación de origen y de datos, límite del cuerpo de solicitudes y campo antispam invisible.
- Privacidad, cookies, condiciones de reserva, información legal y accesibilidad enlazadas en el pie. Los textos identifican los datos empresariales pendientes.
- Aviso de servicios externos y preferencias persistentes 180 días. El mapa sigue cargándose automáticamente en primera visita por decisión del negocio. Se puede desactivar para siguientes visitas. No equivale a consentimiento previo del mapa.
- GA4 preparado, sin conexiones cuando NEXT_PUBLIC_GA_ID está vacío. Solo se conecta tras autorización expresa, no mide el panel ni envía datos del formulario. Las señales publicitarias están desactivadas.
- Título, descripción, canonical, imagen Open Graph 1200×630, Twitter, iconos 16/32/180/192/512 y manifest. Recursos y fuentes locales.
- robots.txt y sitemap.xml basados en APP_ORIGIN; sin dominio válido no se permite indexar. El sitemap incluye la portada, no cada ancla de sección. Páginas legales pendientes y administración llevan noindex.
- Página 404 propia, recuperación de errores, estados de carga de agenda, validación de campos y confirmación de cita con referencia. La confirmación permanece dentro del flujo, sin una página pública que pueda aparentar reservas inexistentes.
- Imágenes mediante next/image con WebP/AVIF según navegador. No se cambió el diseño ni se añadió una barra fija que tape contenido en móvil.

## Antes de contratar/publicar

1. Elegir VPS, dominio y correo técnico de certificados. Configurar DNS y completar .env.vps siguiendo despliegue-vps.md. APP_ORIGIN es público y también se pasa al build para metadatos: al cambiar el dominio hay que reconstruir la imagen.
2. Completar titular/razón social, RUC, domicilio legal, responsables de privacidad, proveedores, bases jurídicas, transferencias, conservación y atención de derechos/incidentes. Aprobar documentos con asesoría local.
3. Confirmar condiciones de reservas/membresías, precio total e impuestos, cancelaciones, retrasos, anticipos y devoluciones. Probar Medicloud con datos ficticios y verificar el aviso de prueba antes de sustituir MEDICLOUD_API_KEY por la clave definitiva.
4. Acreditar licencia comercial de Meganté y derechos de imágenes y personas. Revisar las condiciones y permisos de los servicios anunciados, incluida shisha.
5. Documentar la base jurídica del mapa automático. Si debe requerir consentimiento previo, cambiar esa política antes de publicar; el aviso actual no sustituye ese análisis.
6. Si se desea analítica: crear propiedad GA4, desactivar la medición mejorada automática (incluidos formularios, enlaces e historial; las visitas se envían desde el código) y señales publicitarias en la cuenta, revisar retención/transferencias, añadir NEXT_PUBLIC_GA_ID en .env.vps y reconstruir. Repetir revisión de tráfico antes/después de aceptar y revocar. No activar campañas ni Google Signals sin una revisión nueva.
7. Crear administrador real, verificar SMTP y entrega, programar copias externas cifradas y ensayar restauración. No guardar secretos en Git. Los backups del servidor por sí solos no son copias externas.
8. Verificar sobre el dominio definitivo: HTTPS y redirección HTTP, certificados, cabeceras, cookies de terceros, móvil real/iOS, contraste y teclado, enlaces, carga, recepción de correos, concurrencia de citas y recuperación de base. Pasar Lighthouse en el alojamiento real. No hay una certificación de seguridad, legalidad o accesibilidad implícita.

## Validación local y límites

Registrar los resultados de pruebas y compilación en la entrega. Docker no está instalado en este equipo: el despliegue completo con Caddy y PostgreSQL debe validarse en CI/VPS antes de abrir al público. La CI está preparada pero no se ha ejecutado remotamente con estos cambios locales.

Comprobación local realizada: compilación de producción y ESLint correctos; 16 pruebas automatizadas aprobadas; audit de dependencias de producción sin vulnerabilidades reportadas; 17 rutas/recursos con respuesta esperada; página inexistente y admin preview con 404; reservas bloqueadas con 503 en modo no configurado. Navegador: móvil 320/390 px sin desbordamiento horizontal, mapa automático, desactivación persistente tras recarga y analítica ausente sin configuración. No sustituye la revisión sobre el dominio definitivo.

Revisión móvil adicional: jaguar centrado y ampliado sobre el título; composición con altura flexible y ajuste para pantallas bajas. Verificados 320×568, 390×844 y tablet 768×1024; logo y texto separados, CTA visible en teléfono compacto, agenda sin desbordamiento y sin errores de consola en la compilación de producción. Compilación, ESLint y 16 pruebas aprobados tras el ajuste.
