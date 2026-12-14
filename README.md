# FR-ANATOMY

Aplicación web instalable de Fabian R. Castro. Abrir desde HTTPS o servir localmente con `python3 -m http.server 3050 --directory docs --bind 127.0.0.1` y visitar http://localhost:3050. El despliegue usa GitHub Pages.

El visor usa WebGL2. Para estudiar sin conexión, seleccionar Perfil → Descargar para uso sin conexión y esperar la confirmación antes de cerrar. Los datos se guardan por origen y navegador. Al actualizar los recursos hay que incrementar la versión de docs/sw.js. Las estaciones asociadas al libro de Netter requieren la copia local del lector.

## Reproducción

- `npm ci && npm run build` recompila el visor con Three.js. Los archivos publicados ya incluyen todas las dependencias.
- `python3 tools/migrate.py` vuelve a importar los registros anatómicos de un checkout contiguo de fabycass-hash/sciencegame_trivia. migration.json registra el recuento por familia y la suma SHA-256. Se conservan las opciones y referencias originales. Las ampliaciones están en docs/content.js y docs/course.js.
- Perfil → Cuenta y acceso permite crear cuentas de prueba locales. El acceso propietario utiliza un verificador sin fecha de expiración. La sesión termina al cerrar la pestaña. La seguridad del cliente no sirve para proteger suscripciones reales. No reutilizar contraseñas.
- Para ensayar sincronización voluntaria, aplicar supabase.sql a un proyecto propio y configurar únicamente la URL y la clave pública en docs/cloud.js. Usar cuentas de Supabase Auth previamente creadas. La copia remota sustituye el perfil previa confirmación y se guarda tras cada sesión mientras dure el token. No se sincronizan duelos, roles ni clases. Nunca publicar claves de servicio.
- Clubes, tareas, informes y duelos son locales. El propietario habilita profesores en Administración. Las tarifas son informativas. No hay transacciones, publicidad de terceros, analítica externa ni notificaciones push activas.
- Contenido de práctica sin validación clínica independiente. Los simulacros son educativos y no representan exámenes oficiales.

## Créditos

Mallas y fichas adaptadas de [niuxito/human-body](https://github.com/niuxito/human-body/tree/a0cbc6f154673ad15c9c64d5449bac46962f8fb6). BodyParts3D © The Database Center for Life Science (DBCLS), [CC BY-SA 2.1 Japón](https://creativecommons.org/licenses/by-sa/2.1/jp/). Mallas extraídas a GLB, fichas integradas con señalización y ejercicios. Mallas, fichas y adaptaciones bajo [CC BY-SA 4.0](https://creativecommons.org/licenses/by-sa/4.0/). Más licencias en docs/CREDITS.txt.

## Comprobación y Windows

Ejecuta `node tools/check.mjs` para verificar la integridad del banco, las opciones y las correspondencias con los archivos GLB. Para generar el ejecutable autónomo desde Linux con Go, usa `GOOS=windows GOARCH=amd64 go build -o FR-ANATOMY.exe windows.go`. Abre el archivo en Windows x64 y conserva la consola abierta. Sirve los recursos integrados en http://127.0.0.1:37039/ sin necesidad de red. El progreso de esta dirección es independiente del sitio publicado.

La web publicada sale de la raíz de la rama gh-pages, que contiene una copia de docs. Para publicar cambios, actualiza esa rama con el árbol de docs.

## Atlas y recorrido 2.1

Se añadieron 197 preguntas de unidad y 31 preguntas en 7 talleres. Los talleres se abren en Juegos de práctica y en su módulo. Cada unidad tiene un caso propio. Se mantienen los índices del banco previo para conservar el historial. La aprobación de una lección requiere 60 % y terminar antes del límite cuando corresponda.

La vista femenina cambia la superficie exterior y el aparato reproductor. Para examinar estructuras internas, retira la piel. Las otras capas son compartidas. La selección de vasos y nervios periféricos es parcial. Las colecciones de origen tienen posiciones distintas y se superponen de forma aproximada. La vista separada de los ejercicios altera escala y posición para facilitar la selección.

Para reconstruir la extensión con Blender 4.3, reúne CardioVascular41.fbx y NervousSystem100.fbx de Z-Anatomy junto con los archivos de VH_Female/v1.2 indicados en tools/extend.py. Retira el prefijo VH_F_ de los nombres GLB. Ejecuta blender -b -P tools/extend.py -- /ruta/absoluta/a/los/archivos y después node tools/check.mjs. Conserva los créditos y licencias de docs/CREDITS.txt. Tras actualizar la aplicación vuelve a guardar las capas para el uso sin conexión.

## Edición 3.0

El recorrido contiene 210 lecciones. Se desbloquea el siguiente módulo al aprobar las primeras cinco del anterior. Los identificadores previos se conservan. El acceso libre a Test permite estudiar por fuera de la secuencia. La piel femenina v1.3 se muestra separada del esqueleto de referencia porque no coincide la pose. El despiece usa doce especímenes independientes de Visible Human Female. Separar normaliza escala y distancia. No usar para medir ni diagnosticar.

La lista de mallas se genera con python3 tools/organs.py /ruta/VH_Female/v1.2 tras quitar el prefijo VH_F_ de los GLB locales. Consultar docs/CREDITS.txt. Para verificar modelos y recorrido ejecutar node tools/check.mjs.

Android 8 o superior requiere WebView actualizado con WebGL2. El APK de prueba se compila con bash android/build.sh y SDK_DIR apuntando a la carpeta con ecj.jar, api21.jar, android.jar y las herramientas en android-15. El almacén de firmas de prueba queda fuera del repositorio. La app sirve los recursos empaquetados bajo appassets.androidplatform.net sin permiso de Internet. No incluye sincronización con la web ni actualización automática.
