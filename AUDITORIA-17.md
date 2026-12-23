# FR-HumanBody3D 17 · evaluación educativa

Esta edición de prueba incorpora la revisión 16 y conserva los índices históricos de las preguntas. Las aplicaciones de evaluación usan perfiles independientes de la web. No utilizar para decisiones clínicas.

## Qué se comprobó

- El recorrido de nueve módulos conserva 242 lecciones. Se recorrieron por código en el orden de desbloqueo, comprobando la pertenencia a la unidad y la unicidad literal de 415 enunciados escritos. Las tarjetas, gestos y repaso espaciado pueden volver a evaluar una estructura. No se evaluó psicométricamente la dificultad.
- Las 40 unidades principales incluyen ahora una nueva pregunta de integración con explicación. En reconocimiento se separó la lista de objetivos de la escena de apoyo. Las alternativas de cada pregunta 3D del curso tienen una referencia presente en el contexto. Se revisaron pistas y casos con ambigüedades, aunque la comprobación automática de identificadores no demuestra que cada pregunta tenga una única interpretación médica.
- En Fundamentos se distingue la referencia a la raíz del miembro de la altura. La secuencia proximal a distal se mantiene con la flexión. El radio y la ulna comparten segmento. La posición relativa del radio en posición anatómica es lateral. Fuente consultada, [OpenStax, Anatomy and Physiology 2e, 1.6](https://github.com/openstax/osbooks-anatomy-physiology/blob/main/modules/m45990/index.cnxml).
- En la prueba táctil con un navegador de 390 píxeles de ancho se cargaron 242 mallas al preguntar por radio, ulna y fíbula, y 14 para el cerebelo. Se activó el controlador de respuesta en cada caso. No equivale a una prueba de precisión táctil en todos los teléfonos.
- Para reproducir las comprobaciones ejecutar `npm run build`, `node tools/check.mjs`, `node tools/audit_geometry.mjs`, `python tools/test_course17.py`, `python tools/test_atlas.py` y `python tools/test_review.py` con Chromium y Playwright instalados.

## Procedencia de las mallas

El [inventario](REFERENCIAS-17.tsv) contiene rutas y huellas Git de referencia. Se compararon 36 GLB de la aplicación con el [catálogo de HuBMAP](https://github.com/hubmapconsortium/ccf-3d-reference-object-library/tree/f1a3a63f110e27ff0736047d52d04dba5d3087f9) y ocho FBX fuente con [Z-Anatomy](https://github.com/LluisV/Z-Anatomy/tree/6c7f9016bd5899ac8edafd31b9900c151df42ed6). Para once GLB se confirmó que su contenido binario codificado coincide con el incluido en la [distribución derivada de BodyParts3D de DBCLS](https://github.com/niuxito/human-body/tree/a0cbc6f154673ad15c9c64d5449bac46962f8fb6/models). El acceso al archivo japonés original devolvió HTTP 403. La comparación no valida las transformaciones geométricas ni la continuidad entre especímenes.

## Límites de esta prueba

No se incorporaron nuevas segmentaciones clínicas. Siguen abiertos los hallazgos descritos en la [revisión 16](AUDITORIA-16.md) sobre cara, tejidos mamarios, pelvis, continuidad vascular, nerviosa y linfática, músculos en TC y representación molecular. El catálogo VH_Female v1.2 consultado no contiene una uretra femenina independiente. Se conserva la indicación de modelo orientativo. El contacto de soporte y privacidad ya figura en los textos de la aplicación. La ficha de seguridad es un borrador para revisar antes de distribuir en tiendas. Android usa firma de ensayo y Windows se compiló desde Linux.
