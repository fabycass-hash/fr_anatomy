# FR-HumanBody3D · ficha de privacidad para revisión

**Borrador de la compilación local de prueba.** No presentado en las consolas. No usar estas respuestas para la web, una integración futura de nube ni un binario iOS sin auditar. Responsable indicado en la aplicación, Fabian R. Castro. El contacto público es fabianrcastroc@gmail.com. Falta identificar al responsable legal de distribución, revisar la jurisdicción aplicable y alojar los textos definitivos en direcciones HTTPS accesibles sin sesión.

## Google Play · Seguridad de los datos

| Campo | Respuesta propuesta para el APK local |
| --- | --- |
| ¿Se recogen o comparten tipos de datos requeridos fuera del dispositivo? | No en esta compilación. Confirmar con la versión de distribución y sus SDK. |
| Datos personales, financieros, salud, mensajes, fotos, archivos, contactos, ubicación, actividad, identificadores y diagnóstico | Ninguno transmitido por la aplicación. El procesamiento local se detalla abajo. |
| Seguimiento, publicidad y venta | Ninguno |
| Cifrado de transmisiones y finalidades por categoría | No aplica al flujo exclusivamente local. Si se habilita la nube, repetir el inventario. |
| Creación | Alias y contraseña locales, sin identidad federada. Revisar la definición de cuenta de la consola al presentar. |
| Eliminación | Mi perfil → Eliminar cuenta local → confirmar alias. La política ofrece instrucciones adicionales para borrar todos los perfiles y cachés desde ajustes. Se necesita URL pública y canal externo de asistencia. |
| Auditoría de seguridad independiente | No realizada. No solicitar distintivo. |

El APK no declara permiso de Internet. WebView restringe el origen, desactiva el acceso general a archivos, contenidos, depuración y contenido mixto. La selección explícita de archivos se realiza con el selector del sistema. Se debe probar con proveedores de documentos locales y remotos en Android real. La firma del paquete de ensayo no sirve para distribución. Antes de solicitar publicación revisar el nivel de API vigente, el paquete definitivo, las claves de producción, la declaración de aplicaciones de salud, clasificación de contenido y edades.

## Apple · App Privacy

Para una futura edición nativa que conserve exclusivamente estos flujos, la respuesta candidata es «Datos no recopilados», sin seguimiento ni datos vinculados. No existe un binario nativo iOS auditado. Revisar acceso a archivos, manifiestos de privacidad, API de motivo obligatorio, SDK, funcionamiento en dispositivo, eliminación iniciada desde la aplicación y URL de soporte antes de completar App Store Connect. La versión web instalada en iOS sigue haciendo peticiones al hospedaje.

## Inventario y límites

- El alias, verificador con sal de usuarios registrados, preferencias, marcadores, resultados, reportes y relaciones comunitarias se almacenan en el perfil del navegador. No se cifra la base local. El gestor de contraseñas puede usar su propia sincronización si la persona guarda una clave.
- Los documentos y fotos seleccionados se procesan en memoria. El lector se cierra al salir. Los recursos anatómicos descargados pertenecen a la instalación y se conservan al borrar un perfil.
- Las licencias de cortesía están integradas en el cliente. El borrado elimina datos locales y conserva esos permisos. Una licencia o rol local no constituye autorización segura para un servicio remoto. Si se comercializa el acceso, trasladar la autorización y verificación de compras a un servidor y prever revocación.
- La edición web solicita archivos al alojamiento. Revisar IP, registros y retención con el proveedor antes de publicar. Los datos del navegador y las copias que gestione el sistema operativo están fuera del control del desarrollador.
- El borrado en varias claves de almacenamiento local no es transaccional. Probar falta de espacio, varias pestañas, sesiones restauradas, cancelación y perfiles de versiones anteriores. Los reportes antiguos sin autor solo pueden purgarse de forma global.

## Referencias oficiales para la presentación

[Google Play, Seguridad de los datos](https://support.google.com/googleplay/android-developer/answer/10787469) · [Eliminación de cuentas](https://support.google.com/googleplay/android-developer/answer/13327111) · [Apple, privacidad de la app](https://developer.apple.com/app-store/app-privacy-details/) · [Apple, eliminación de cuentas](https://developer.apple.com/support/offering-account-deletion-in-your-app/) · [Manifiestos de privacidad](https://developer.apple.com/documentation/bundleresources/privacy-manifest-files).
