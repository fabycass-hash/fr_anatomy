# FR-HumanBody3D · revisión técnica 18

Versión de prueba educativa. No validada para decisiones clínicas. La revisión geométrica abarca los 82 archivos GLB, con 3.442 mallas y 6.269.014 vértices. Incluye alternativas para distintas vistas y sexos y piezas que se sustituyen al cargar. Las 3.258 claves de pieza no representan 3.258 órganos únicos.

## Cambios y mediciones

- Al entrar al atlas desde el menú o la portada se inicia el modelo masculino. Dentro de la sesión se puede cambiar de modelo.
- Se incorporaron 42 grupos bilaterales de ramas nerviosas y vasculares de Z-Anatomy. Se conservan los nombres de origen y las fichas en tools/branches18.txt. El cutáneo femoral lateral es sensitivo. Su destino es la piel anterolateral del muslo. Se ajustó la posición en el modelo masculino. En las proyecciones anterior, lateral y oblicua de ambos modelos sus vértices quedan dentro de la silueta. El margen mínimo femenino medido fue de 0,145 mm. No se ha validado la distribución de cada rama terminal.
- En ambos plexos se adaptaron la división posterior del tronco inferior y el origen del nervio axilar a los extremos del fascículo posterior. Las distancias mínimas a la superficie del fascículo pasaron de 10,655 y 7,068 mm a 0,391 y como máximo 0,006 mm respectivamente. El ajuste alinea los centros de las secciones. No fusiona las superficies.
- Se añadieron las tributarias musculofrénicas y epigástricas superiores. Se ajustó el trayecto torácico, incluida la curva superior que en la proyección anterior femenina sobresalía hasta 2,774 mm. El nuevo margen anterior de las venas torácicas internas supera 2 mm en ambos lados. La separación mínima medida con las braquiocefálicas es de 0,007 mm a la derecha y 0,015 mm a la izquierda.
- Se distinguieron ambos lóbulos tiroideos y el istmo mediante una división didáctica. El lóbulo piramidal, variante anatómica, es opcional. Se añadió el cricoides. El territorio reúne también las paratiroides disponibles.
- Se eliminó de la vista la duplicación de la uretra masculina entre capas y se usa la referencia de Z-Anatomy. Se diferenciaron la unión cervicovaginal y el conducto vaginal. La uretra femenina sigue siendo una aproximación de 39 mm.
- Se ajustó la cara profunda de la mama al pectoral en la zona de contacto. En una cuadrícula de 2 mm, con 1.267 y 1.290 muestras de proyección común, los percentiles 10 y 90 de la diferencia de profundidad pasaron de −1,65 y 0,45 a −0,16 y 0,12 mm a la derecha y de −1,68 y 0,76 a −0,14 y 0,10 mm a la izquierda. Persisten extremos de hasta 26,06 y 24,66 mm en la proyección. Un rayo puede atravesar un intervalo entre porciones. No se estiró el tejido para rellenar indiscriminadamente esas distancias.
- Articulaciones y ligamentos reúne 59 grupos bilaterales en nueve regiones. Se puede retirar la cápsula cuando está disponible. Se incluyeron bolsas y retináculos de la rodilla y tendones del tobillo en las vistas regionales. Al mostrar esqueleto y articulaciones se usan 33 piezas óseas de la misma fuente. En los cuatro meniscos la distancia mínima a la tibia es de 0,007 a 0,079 mm.
- En TC, la comparación conserva los rótulos de varias estructuras en sus colores cuando existe segmentación en el corte. Se verificó la presencia de dos etiquetas simultáneas en axial. Las 155 etiquetas de 464 cortes proceden de la segmentación previa.

## Lectura de las tablas

- geometry.tsv identifica pieza, lateralidad y dimensiones de los límites espaciales en mm.
- topology18.tsv cuenta componentes, contornos, aristas de multiplicidad mayor de dos y triángulos colapsados al redondear a 0,001 mm. boundaries18.tsv localiza contornos abiertos de mallas nerviosas, vasculares y linfáticas. Un borde puede ser un corte de origen. Una punta cerrada tampoco acredita inervación.
- continuity.tsv contiene 99 mediciones seleccionadas de proximidad vértice-superficie en ambos sentidos. Una distancia pequeña también puede indicar solapamiento. No mide la permeabilidad ni la continuidad de la luz.
- envelope18.tsv comprueba la primera superficie de piel por dirección desde el exterior. No descarta cruces internos. Las capas anidadas producen resultados ambiguos al contar intersecciones por paridad.

## Trabajo pendiente

Quedan por verificar las terminaciones de cabeza, cuello, tronco y extremidades contra sus territorios individuales. Se registraron 1,396 mm entre ciático y fibular común y 1,934 mm entre uréter y riñón derechos. Hay diferencias de postura entre la superficie femenina y las extremidades de referencia. Faltan una reconstrucción específica del pectoral femenino, la revisión de vejiga y uretra en ambos modelos, labios vulvares y orificio vaginal independientes, membrana y líquido sinovial diferenciados, otras inserciones y segmentaciones musculares de TC en cuello, tronco y extremidades. Hace falta contraste por especialistas y comprobación en dispositivos físicos.

## Reproducción

Fuentes y licencias en docs/CREDITS.txt. Las adaptaciones espaciales son propias. Desde la raíz con dependencias instaladas, Blender, Python con NumPy, SciPy y Playwright y Chromium disponibles, ejecutar sobre los modelos incluidos

```sh
npm run build
node tools/check.mjs
node tools/audit_geometry.mjs
node tools/mesh_review.mjs /tmp/frmesh
python tools/topology18.py /tmp/frmesh
python tools/contact18.py /tmp/frmesh
blender -b -P tools/envelope18.py -- /tmp/frmesh
node tools/continuity.mjs
python tools/test_registration18.py
python tools/test_atlas.py
```
