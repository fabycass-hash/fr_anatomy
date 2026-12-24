# FR-HumanBody3D · revisión 20

**Edición de evaluación.** Las medidas verifican geometría en el sistema de coordenadas de la aplicación. Se combinaron mallas de referencia de distintos individuos. No se ha obtenido una segmentación clínica nueva ni validado cada relación funcional.

## Cómo revisar los cambios

En Cuerpo Humano 3D, abrir «Colon por segmentos». Seleccionar sucesivamente colon descendente, sigmoide, recto y conducto anal. Comparar las piezas en posición anatómica. La vista separada cambia la escala. «Unión anorrectal y esfínteres» reúne recto, conducto y músculos esfínteres. Para revisar la vía aérea abrir «Tiroides, paratiroides y laringe» y girar a lateral. El despiece independiente de Visible Human conserva el registro de su propio espécimen.

## Resultados y límites

- La edición 19 combinaba un supuesto sigmoide de Z-Anatomy con el recto de otra fuente. Se detectaron 1.485 pares de triángulos en intersección. Se reemplazaron las cuatro porciones del colon y el recto por una superficie de BodyParts3D unida, dividida y adaptada al conjunto. Los extremos contiguos comparten coordenadas. Las flexuras y la unión rectosigmoidea se delimitan de forma didáctica. Compartir un borde no demuestra que el límite histológico sea exacto.
- El extremo distal del recto se separó como conducto. Se ajustaron el calibre y la dirección. Los esfínteres son envolturas esquemáticas concéntricas del eje del modelo. No representan las fibras ni las porciones profundas, superficiales y subcutáneas del esfínter externo. No se han validado las relaciones completas del suelo pélvico ni los demás esfínteres.
- Antes había 566 pares de triángulos en intersección entre tráquea y cricoides. Se ajustaron altura, profundidad y calibre, se reparó el arco anterior y se adaptaron faringe, esófago, tiroides, paratiroides y yugulares anteriores. La separación vertical entre las superficies es de unos 0,71 mm. Es una medida del modelo, no el espesor del ligamento cricotraqueal. El ligamento no está segmentado.
- Se ajustaron las superficies intestinales respecto de los vasos y nervios conservando las uniones entre segmentos. Se incorporaron notas sobre territorios de irrigación, drenaje e inervación. El recorrido de las ramas finas, la nutrición tisular, la continuidad luminal y las terminaciones funcionales siguen sin validación individual.
- Persisten contactos que requieren revisión, entre ellos recto y sacro, recto y estructuras pélvicas, musculatura del suelo pélvico y esfínter externo, esófago y vasos torácicos, y ganglios paratraqueales y tráquea. Hay contactos con superficies internas de la malla de piel. El registro compartido de los órganos no resuelve todas las diferencias sexuales o posturales.

## Cómo interpretar los archivos

**geometry.tsv** y **topology18.tsv** registran todas las fuentes, incluidas alternativas y originales sustituidos. Para las 25 piezas ajustadas se usa Regions20.glb. **boundaries18.tsv** registra contornos de vasos, nervios y estructuras linfáticas. Los nombres históricos de los archivos se mantienen para reproducir la cadena de herramientas.

**contacts20.tsv** recoge pares de mallas con intersecciones triangulares en el ensamblaje completo antes de ocultar capas. M indica masculino, F femenino y MF ambos. Se evaluaron 1.946 piezas en M y 1.969 en F, con 574 vasculares, 305 nerviosas y 54 linfáticas en cada uno. Se excluyen vistas separadas y despieces de otros especímenes. Los cruces de triángulos incluyen contactos esperables en una unión. No detectan por sí solos una pieza completamente contenida dentro de otra. La cantidad de pares depende de la resolución y no se debe interpretar como un recuento de errores.

**terminaciones20.tsv** enumera por modelo y sistema los bordes abiertos y la pieza diferente del mismo sistema con el vértice más próximo al centro del borde. Se incluye una fila para cada malla sin bordes abiertos. La distancia es una cota geométrica. Un borde puede ser una abertura, un corte de malla o una discontinuidad. Un vecino próximo no prueba que su conexión sea apropiada. Los extremos cerrados requieren revisión adicional. **continuity.tsv** conserva pruebas de proximidad selectivas y no sustituye este análisis.

## Reproducción

Generar Regions20.glb desde las coordenadas de la revisión 19 con Blender y tools/regions20.py. Para auditar la edición incluida, ejecutar desde la raíz, en este orden y sin ejecutar dos escritores de la misma tabla a la vez.

```sh
npm run build
node tools/check.mjs
node tools/audit_geometry.mjs
node tools/mesh_review.mjs /tmp/mesh20
node tools/assembly20.mjs /tmp/mesh20
python tools/topology18.py /tmp/mesh20
python tools/endpoints20.py /tmp/mesh20
blender -b --python-exit-code 1 -P tools/cross20.py -- /tmp/mesh20
blender -b --python-exit-code 1 -P tools/check20.py -- /tmp/mesh20
node tools/continuity.mjs
python tools/test_registration18.py
python tools/test_atlas.py
```
