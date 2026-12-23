# FR-HumanBody3D · Auditoría técnica de la edición 15

## Qué se comprobó

El [inventario](geometry.tsv) identifica 73 archivos GLB, 3.184 mallas y 3.051 identificadores, incluidas las variantes por espécimen. Se revisaron los índices de los archivos y su asociación a 102 territorios. Esta revisión no certifica que se hayan segmentado todas las estructuras humanas ni que el registro sea clínicamente exacto.

## Modelo femenino

- La piel de referencia tenía 765.280 vértices para 191.322 posiciones. Al soldar los vértices coincidentes y recalcular las normales antes de simplificar se obtuvieron cero bordes abiertos en la superficie completa. La piel se muestra opaca y el modo general evita dibujar ojos o glándulas por debajo de ella. El cabello largo se presenta como una opción de diseño del modelo.
- En **Mama y plano pectoral**, «Exponer glándula» retira la fascia superficial y la grasa. Se añadieron el tejido conjuntivo laxo retromamario y la fascia pectoral profunda. Los planos, lobulillos, conductos, papila y región pilosa son aproximaciones docentes. El lecho pectoral parte de un modelo compartido, ajustado al contorno femenino. No se dispone de una segmentación de todos esos tejidos en una sola persona. El contacto entre superficies en un punto no garantiza la ausencia de huecos o solapamientos en toda la región.
- En **Pelvis femenina**, los riñones, pelvis renales, uréteres y vejiga proceden de VH Female v1.2 en el mismo marco de referencia que el útero y la vagina. La uretra dibujada sigue un trayecto aproximado de 39 mm desde el cuello vesical y anterior a la vagina. No se reconstruyeron los esfínteres ni el vestíbulo completo. Sigue pendiente revisar clínicamente los órganos reproductores y sus relaciones con el suelo pélvico.
- Fuera de estas adaptaciones, ambos modelos comparten parte del esqueleto, la musculatura, los nervios y los vasos. La integración de especímenes diferentes no representa una disección individual.

## Vasos y nervios

Se registraron 40 piezas vasculares de Z-Anatomy en el mismo marco que las ramas periféricas. Se añadieron las seis divisiones del plexo braquial de cada lado. Desde «Región o territorio» se pueden seguir las piezas manteniendo visibles sus vecinas.

El [registro de proximidad](continuity.tsv) contiene 69 comprobaciones, 28 de ellas vasculares. El cálculo toma la menor distancia de los vértices de cada malla a los triángulos de la otra en ambos sentidos. Es una muestra geométrica. Distancias pequeñas también pueden indicar solapamiento y no prueban que exista una luz vascular continua ni una conexión funcional. El muestreo no permite estimar el porcentaje de discontinuidades de toda la red.

| Unión | Derecha | Izquierda |
|---|---:|---:|
| Yugular interna y braquiocefálica | 0,005 mm | 0,064 mm |
| Subclavia venosa y axilar | 0,090 mm | 0,096 mm |
| Subclavia arterial y axilar | 0,040 mm | 0,057 mm |

Persisten discontinuidades entre la división posterior del tronco inferior y el fascículo posterior (10,66 mm), entre este y el nervio axilar (7,07 mm) y entre ciático y fibular común (1,40 mm). En los territorios nerviosos, «Mostrar guías de continuidad» señala esos intervalos con líneas turquesas discontinuas. Las guías están desactivadas por defecto y no sustituyen la geometría ausente. Faltan también segmentos independientes de los fascículos lateral y medial y de las raíces del nervio mediano.

## Reproducción

Ejecutar `npm run build`, `node tools/check.mjs`, `node tools/audit_geometry.mjs` y `node tools/continuity.mjs`. Las pruebas de Chromium y Playwright incluyen `tools/test_routes.py`, `tools/test_head.py` y `tools/test_atlas.py`. Las fuentes y las adaptaciones se documentan en [Créditos](docs/CREDITS.txt).

## Comprobación y reproducción

- `node tools/audit_geometry.mjs` comprueba integridad de los archivos, territorios y límites de regresión específicos de estas mallas. `node tools/continuity.mjs` genera la tabla de distancias. Requieren las dependencias del proyecto.
- `python tools/test_routes.py` comprueba en Chromium la selección por lado, la uretra femenina, el despiece de la mama y la activación de guías. `python tools/test_head.py` comprueba la opacidad del material y que se retiren los anexos. Son pruebas de software, no una evaluación clínica ni pruebas en teléfonos físicos.
- Para regenerar las adaptaciones en un árbol de trabajo de desarrollo, `node tools/pectorals.mjs /tmp/pect.json /tmp/parts.json` prepara los índices. Los generadores de Blender reciben tras `--` los siguientes datos. `tools/routes15.py` recibe el directorio de FBX Z-Anatomy y el archivo `parts.json`. `tools/female15.py` recibe las referencias de VH Female con nombres sin el prefijo VH_F_ y parte de la piel de la edición 14. `tools/mammary15.py` usa la piel soldada. `tools/pectorals.py` recibe `pect.json`. Los GLB ya generados se distribuyen en la aplicación.
