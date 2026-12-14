# FR-ANATOMY

Aplicación web instalable de Fabian R. Castro. Abrir desde HTTPS o servir localmente con `python3 -m http.server 3050 --directory docs --bind 127.0.0.1` y visitar http://localhost:3050. El despliegue usa GitHub Pages.

El visor usa WebGL2. Para estudiar sin conexión, seleccionar Perfil → Descargar para uso sin conexión y esperar la confirmación antes de cerrar. Los datos se guardan por origen y navegador. Al actualizar los recursos hay que incrementar la versión de docs/sw.js. Las estaciones asociadas al libro de Netter requieren la copia local del lector.

## Reproducción

- `npm ci && npm run build` recompila el visor con Three.js. Los archivos publicados ya incluyen todas las dependencias.
- `python3 tools/migrate.py` vuelve a importar los registros anatómicos de un checkout contiguo de fabycass-hash/sciencegame_trivia. migration.json registra el recuento por familia y la suma SHA-256. Se conservan las opciones y referencias originales. Las ocho preguntas adicionales están en docs/content.js.
- Perfil → Cuenta y acceso permite crear cuentas de prueba locales. El acceso propietario utiliza un verificador sin fecha de expiración. La sesión termina al cerrar la pestaña. La seguridad del cliente no sirve para proteger suscripciones reales. No reutilizar contraseñas.
- Para ensayar sincronización voluntaria, aplicar supabase.sql a un proyecto propio y configurar únicamente la URL y la clave pública en docs/cloud.js. Usar cuentas de Supabase Auth previamente creadas. La copia remota sustituye el perfil previa confirmación y se guarda tras cada sesión mientras dure el token. No se sincronizan duelos, roles ni clases. Nunca publicar claves de servicio.
- Clubes, tareas, informes y duelos son locales. El propietario habilita profesores en Administración. Las tarifas son informativas. No hay transacciones, publicidad de terceros, analítica externa ni notificaciones push activas.
- Contenido de práctica sin validación clínica independiente. Los simulacros son educativos y no representan exámenes oficiales.

## Créditos

Mallas y fichas adaptadas de [niuxito/human-body](https://github.com/niuxito/human-body/tree/a0cbc6f154673ad15c9c64d5449bac46962f8fb6). BodyParts3D © The Database Center for Life Science (DBCLS), [CC BY-SA 2.1 Japón](https://creativecommons.org/licenses/by-sa/2.1/jp/). Mallas extraídas a GLB, fichas integradas con señalización y ejercicios. Mallas, fichas y adaptaciones bajo [CC BY-SA 4.0](https://creativecommons.org/licenses/by-sa/4.0/). Más licencias en docs/CREDITS.txt.

## Comprobación y Windows

Ejecuta `node tools/check.mjs` para verificar la integridad del banco, las opciones y las correspondencias con los archivos GLB. Para generar el ejecutable autónomo desde Linux con Go, usa `GOOS=windows GOARCH=amd64 go build -o FR-ANATOMY.exe windows.go`. Abre el archivo en Windows x64 y conserva la consola abierta. Sirve los recursos integrados en http://127.0.0.1:37039/ sin necesidad de red. El progreso de esta dirección es independiente del sitio publicado.

La web publicada sale de la raíz de la rama gh-pages, que contiene una copia de docs. Para publicar cambios, actualiza esa rama con el árbol de docs.
