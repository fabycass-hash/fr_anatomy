# FR-HumanBody3D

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

## Evaluación local del atlas regional y de cortes

No se actualiza el sitio público ni la rama de descargas al compilar. Para ensayar esta revisión desde la raíz, sirve docs con `python3 -m http.server 3070 --bind 127.0.0.1 --directory docs` y abre http://127.0.0.1:3070/. Desde Atlas se accede a Atlas de cortes, Disección por órgano y Detalle por región. Perfil → Descargar guarda también el volumen (unos 33 MB) para uso sin conexión. Los puntos guardados se conservan en el perfil local.

- `npm ci && npm run build` recompila el visor. Ejecuta `node tools/check.mjs` y `python3 tools/test_atlas.py`. Esta última prueba necesita Chromium y Playwright para Python, ejecuta WebGL en software y usa un perfil temporal.
- `bash tools/preview.sh /ruta/de/salida` genera copias de prueba. Usa Go, el SDK indicado arriba y un identificador Android independiente, cl.franatomy.atlastest. El ejecutable Windows abre 127.0.0.1 en el puerto 37040. Las dos copias mantienen el progreso separado de la edición pública.
- Para regenerar las mallas regionales con Blender 4.3, usa `blender -b -P tools/systems.py -- /ruta/fbx` con los archivos CardioVascular41, NervousSystem100, VisceralSystem100, LymphoidOrgans100 y Regions of human body100 de Z-Anatomy. Las etiquetas y fichas se encuentran en tools/regions.txt. Para la pelvis usa `python3 tools/pelvis.py /ruta/glb` con los GLB de HuBMAP VH_Female v1.2 sin el prefijo VH_F_. Consulta docs/CREDITS.txt para atribuciones y licencias.
- `python3 tools/volume.py /ruta/dicom` requiere NumPy y pydicom y toma los índices 0000, 0004, …, 1872 del VHM enlazado en los créditos. Los cortes transversales se promedian por bloques de 2 × 2 y se codifican en 8 bits. En el visor, los números de posición indican muestras, no milímetros ni unidades Hounsfield. Los planos longitudinales usan una separación de origen supuesta de 1 mm. Los puntos de las láminas académicas se aproximan al corte disponible más cercano.
- Los modelos y material de imagen pertenecen a individuos distintos. No se ha realizado registro clínico entre modelos ni validación docente externa. Las regiones cutáneas son referencias aproximadas y los marcadores linfáticos señalan grupos. Se conserva anatomía compartida para las capas internas. No es un dispositivo para diagnóstico.

## Evaluación 5

Los accesos 3D y TC abren espacios independientes. Las preguntas se conservan en Test. Se mantienen los identificadores de los modelos anteriores. Los perfiles locales y la descarga sin conexión dependen del navegador. Vuelve a guardar los recursos después de actualizar.

- 3D incluye 19 despieces y 30 territorios. El selector de profundidad aparece cuando el rayo atraviesa varias piezas. Las guías de siete huesos son aproximaciones sobre la superficie y no delimitan porciones individuales. Los sistemas internos compartidos no corresponden todos al mismo donante.
- TC utiliza una vista previa multiplanar y bloques de ocho cortes axiales de 520 × 552. La resolución superior requiere DecompressionStream y el bloque descargado. Existen 62 referencias en 16 niveles axiales. Los demás niveles permiten exploración libre. La coloración opcional depende de la intensidad. No se ha realizado segmentación integral ni validación diagnóstica.
- Para reproducir el detalle axial, guarda en un archivo NumPy los 469 pixel_array originales en orden ascendente, sin promediar. Ejecuta `python tools/axial.py archivo.npy`. Las mallas suplementarias se indexan con `python tools/hra.py directorio_v1.2`. La superficie fem.glb corresponde a VH_F_Skin.glb de esa colección. Para regenerar el material regional usa `blender -b -P tools/systems.py -- directorio_fbx`.

## Evaluación 6

El plan gratuito incluye la muestra de cinco huesos del miembro superior. Los visores avanzados requieren Premium en la interfaz, incluso si el perfil obtuvo capas en ediciones anteriores. Las lecciones y Test conservan sus imágenes. La aplicación es estática y los recursos están incluidos en los instaladores. Este control local no protege archivos públicos ni acredita pagos. Para un servicio de suscripción se necesita validar derechos en el servidor.

Se separan las vistas visual, auditiva y vestibular de las vías nerviosas. Las geometrías regionales alternativas se conservan en sus despieces. Las fichas y etiquetas requieren revisión académica independiente. El recorrido añade 32 unidades aplicadas y mantiene las claves previas.

Los tres planos comparten una máscara de 260 × 276 × 469 y 118 clases o grupos, con cobertura parcial en 464 niveles. Los índices 0, 1, 2, 467 y 468 se mantienen sin máscara. Los contornos automáticos son aproximados. El color de una región no es único. Al tocar una región se destaca su clase y se conserva al recorrer la serie. El grupo paravertebral y el iliopsoas no distinguen sus componentes individuales. La ausencia de etiqueta no indica ausencia anatómica.

Para reproducir las mallas usa `blender -b -P tools/branches.py -- directorio_fbx` con los archivos Cardiovascular, NervousSystem y SkeletalSystem de Z-Anatomy. Para los rótulos, usa el volumen de la edición 5 y el checkpoint fold_0 de Dataset297_TotalSegmentator_total_3mm_1559subj de la publicación v2.0.0-weights. Ejecuta `python tools/segment.py ct.npy checkpoint_final.pth pred.npy` y `python tools/masks.py pred.npy ct.npy` desde la raíz. Se utilizaron PyTorch 2.6.0 para CPU, dynamic-network-architectures 0.3.1, NumPy 2 y SciPy. La orientación, la distancia entre niveles y el desplazamiento de intensidad son supuestos para esta serie educativa sin calibración clínica.

## Evaluación 7

- Fundamentos incorpora una guía ilustrada. Las correcciones de terminología se aplican al importar las preguntas sin alterar el archivo de origen.
- En Premium, usa **Aislar → Explorar por dentro**. Se muestran modelos representativos de tejido y un ejemplo molecular, sin continuidad geométrica con la pieza. La textura superficial es sintética. La dirección de las estrías no representa mediciones histológicas.
- Para recalcular el ATP, instala RDKit 2026.09.3 y ejecuta `python tools/atp.py` y `npm run build`. Modelo de ATP⁴⁻ en una conformación calculada con UFF, sin solvente ni magnesio. Los enlaces representan conectividad.
- En TC, **Seguir estructura** recorre exclusivamente los cortes con detecciones de la clase elegida. La cruz se sitúa dentro de la máscara cerca de su centroide. Puede saltar entre porciones desconectadas. No reconstruye el trayecto de un nervio o vaso ausente ni sustituye la revisión por un especialista.
- Para verificar la versión ejecuta `node tools/check.mjs`, `node tools/check_tracks.mjs` y `python tools/test_atlas.py` con Chromium y Playwright. Los controles automáticos comprueban coherencia de los datos y comportamiento en pantalla. No constituyen validación clínica.

## Piloto microscópico en main

En Premium, busca **Corazón (pared)** o **Fémur** y pulsa **Explorar por dentro →**. El acceso se limita a las piezas BodyParts3D 551 y 129. El fémur conserva la lateralidad seleccionada. La ruta superior vuelve a cualquier nivel o a la combinación de capas de origen.

- El miocardio conduce al cardiomiocito y al sarcómero. Toca los filamentos rosados para abrir actina y los morados para abrir miosina. La barra inferior central representa la banda A y las dos porciones laterales representan la suma indicada de banda I.
- El fémur conduce a una osteona y al osteocito. Los modelos son esquemas normalizados por escena. Las medidas del sarcómero ilustran un ejemplo de deslizamiento, sin pretender ser constantes universales. Los modelos de proteínas representan su organización y no coordenadas atómicas.
- La versión de caché es `fr-atlas-v8-pilot1`. Los dos scripts nuevos están incluidos en el núcleo sin conexión. Guarda los sistemas esquelético y cardiovascular antes de desconectarte para disponer de las piezas de origen.
- En TC, usa **Seguir músculo** para los glúteos mayor, medio y menor, el grupo paravertebral y el iliopsoas de ambos lados. Al seguir una máscara, los controles de corte recorren las detecciones. Pulsa **Quitar** para volver al desplazamiento libre. Se muestran hasta seis nombres en cada imagen y la lista de detecciones del corte debajo.

## Edición 9 · Exploración por escalas

Abrir `edicion9.html` para activar la caché `fr-atlas-v9-journeys`. Con acceso Premium, entrar en 3D, escoger una de las ocho rutas en **Explorar por dentro** y tocar la geometría. La ruta superior permite volver a una escala anterior. El corazón tiene un plano de corte desplazable. En la sinapsis se pueden seleccionar las vesículas violetas o las partículas doradas. En el sarcómero se seleccionan los filamentos rosados o morados. Los controles de práctica se mantienen para las escenas que tienen lección.

- Modelos de entrada del atlas local y dos vistas de referencia adicionales con 141 mallas BodyParts3D, acreditadas en docs/CREDITS.txt. Las escenas microscópicas se generan en Three.js. No hay registro geométrico continuo ni correspondencia clínica entre una coordenada de una malla y un espécimen microscópico. Algunas transiciones muestran relaciones entre células o cambios a una escala mayor.
- Para regenerar la selección, obtener de ashemag/human-atlas en el commit indicado en los créditos los archivos public/models/atlas.json, body-8.bin y body-9.bin. Guardarlos como body9.json, bp8.bin y bp9.bin en una carpeta temporal y ejecutar `python tools/bodyparts9.py CARPETA`. Este paso ya está resuelto en la distribución.
- Ejecutar `npm run build`, `node tools/check.mjs`, `node tools/check_tracks.mjs`, `python tools/test_atlas.py` y `python tools/test_journeys.py`.

## Evaluación 10

En el atlas, Ocultar ofrece los lados que tienen mallas independientes. El historial conserva hasta 50 pasos durante la exploración. En el interior, las migas permiten cambiar de escala. Las superficies moleculares aproximan el contorno a partir de carbonos alfa de 1ATN y 1MYS. Para regenerarlas, ejecutar `python tools/molecules.py 1atn.pdb 1mys.pdb` con NumPy, SciPy y scikit-image. Ver los límites de los modelos en docs/CREDITS.txt.

La TC incorpora 29 grupos adicionales de cabeza y cuello, para un total de 147 etiquetas y 39 opciones en el selector muscular, contando lados por separado. Sobre la base de la edición 6, extraer los modelos TotalSegmentator v2.3.0-weights en una carpeta y ejecutar `python tools/segment_neck.py ct.npy carpeta ID` para cada ID 777, 778 y 779. Ejecutar después `python tools/merge_neck.py /tmp/mask6.npy carpeta` y `node tools/check_tracks.mjs`. Las etiquetas son aproximaciones educativas.

Los perfiles se conservan en el dispositivo. La opción Recordar mantiene la sesión hasta salir o borrar datos. El guardado de claves depende del gestor del navegador. Evitar esta opción en equipos compartidos. Conservar las entradas de docs/owner.js al actualizar. El acceso local sin caducidad no proporciona autenticación de servidor.

## Edición 11

Abrir edicion11.html para actualizar la caché. En la edición Premium, Cuerpo completo activa los 13 sistemas. Con la piel intacta se evita dibujar órganos cubiertos. Desactiva Tegumentario para revelar las capas profundas. Los despieces por órgano son especímenes separados. El buscador admite «patela» y «rótula». Los reparos del húmero se proyectan sobre la superficie de cada malla y son orientativos.

En Imagen médica, seleccionar una estructura y pulsar Fijar. Repetir con otras estructuras para compararlas. Cada una conserva su color durante el recorrido. La última seleccionada dirige el seguimiento. Las referencias parciales de deltoides, pectoral mayor, vasto lateral e intermedio solo orientan dentro de las zonas muestreadas. Para reproducir las 155 etiquetas se requiere el archivo labels.bin de la edición 10 como entrada de tools/study_regions.py.

La vista de ADN se abre desde el cardiomiocito. Para generar los átomos locales, ejecutar `python tools/atomic.py 1BNA.pdb 1ATN.pdb`. Los datos estructurales no simulan la dinámica real de las moléculas. Las referencias se detallan en docs/CREDITS.txt.

Validación con `npm run build`, `node tools/check.mjs`, `node tools/check_tracks.mjs`, `python tools/test_atlas.py`, `python tools/test_layers.py` y `python tools/test_journeys.py`.

## Edición 12 · Anatomía regional

En 3D → Región o territorio, elegir Cráneo y mandíbula, Atlas y axis o una de las siete vistas de miología. Al seleccionar una pieza, el menú Reparos y porciones muestra las referencias disponibles. El buscador admite términos españoles, sinónimos y términos latinos de la fuente.

* [Inventario geométrico](geometry.tsv). Incluye las tres extensiones de la caja alineada con los ejes del modelo en milímetros, tras aplicar las matrices del GLB. Una misma estructura puede tener más de un espécimen. Las extensiones no equivalen a longitudes anatómicas ni prueban que las fuentes estén alineadas. Medir calcula la distancia euclidiana entre dos puntos visibles en la geometría activa, fuera del modo separado. La barra corresponde al plano de enfoque.
* [Inventario de referencias](references.tsv). Las 590 referencias de Z-Anatomy proceden de líneas de rotulación, no de segmentos independientes. Hay además ocho contactos aproximados entre huesos y 34 regiones manuales. Las siete guías regionales no sitúan un punto sin verificar. Los marcadores segmentarios del hígado del FBX se descartaron por una inconsistencia de lateralidad del segmento II. Se conserva la disección HRA.
* Las medidas de las vistas atómicas son distancias entre centros en ångströms. Los enlaces son inferencias por proximidad y radios covalentes. Las transiciones entre tejidos y moléculas cambian de sistema de coordenadas y no representan un desplazamiento a escala continua.

Reproducción con Blender 4.3 y archivos de LluisV/Z-Anatomy, Resources/Models/FBX y Resources/Translations0.txt. Mantener los nombres indicados en los comandos.

```sh
blender -b -P tools/osteology.py -- SkeletalSystem100.fbx Translations0.txt
blender -b -P tools/osteology.py -- VisceralSystem100.fbx Translations0.txt
blender -b -P tools/myology.py -- MuscularSystem100.fbx Translations0.txt
node tools/audit_geometry.mjs
node tools/check.mjs
python tools/test_references.py
```

Las comprobaciones técnicas detectan índices fuera de rango, dimensiones nulas, coordenadas no finitas y piezas sin correspondencia. No constituyen una validación clínica de anatomía, normalidad dimensional ni exhaustividad. Los nuevos recursos derivados y sus atribuciones figuran en docs/CREDITS.txt.
