# Edición 26 · Guía para revisión docente

El recorrido reúne las antiguas etapas de cada tema en una sesión de identificación, relación y aplicación. Los talleres regionales se integran en ocho seminarios. Se conservan el historial, los repasos, el acceso a módulos iniciados y los seminarios clínicos ya aprobados. Las unidades reformuladas requieren nueva evaluación. Aprobación con 70 % de aciertos, o 80 % en clínica. Todos los ítems de la lección se pueden responder aunque se acumulen errores.

|Módulo|Ejercicios del recorrido|Test|
|---|---:|---:|
|Fundamentos|105|150|
|Histología|100|66|
|Osteología|57|348|
|Miología|115|1923|
|Artrología|53|34|
|Neuroanatomía|72|1264|
|Angiología|75|269|
|Esplacnología|83|687|
|Anatomía clínica|250|123|
|Total|910|4864|

Recorrido-26.tsv incluye enunciados, claves y alternativas para inspección. En las preguntas de modelo se identifica el objetivo y las alternativas de reconocimiento se seleccionan al ejecutar. La repetición espaciada, la práctica libre y los reintentos pueden recuperar preguntas. Se comprueba la unicidad de enunciados normalizados y de los 70 objetivos de reconocimiento o localización. Un mismo concepto puede ser relevante en distintas preguntas. Los 250 casos de MedPix conservan la procedencia y las limitaciones descritas en AUDITORIA-25.md.

## Verificación

Ejecutar `node tools/exams26.mjs` para reconstruir las alternativas de miología con los campos del atlas. Ejecutar `npm run build`, `node tools/check.mjs` y las pruebas de Chromium en tools/test_route26.py, tools/test_stations26.py, tools/test_personal24.py, tools/test_cases25.py y tools/test_atlas.py. Los controles técnicos no certifican la corrección de las fichas originales, la equivalencia semántica de distractores ni la cobertura total del programa de una facultad. Se recomienda revisión docente antes del uso sumativo.

Los esquemas de histología son ilustraciones docentes originales, sin escala de microscopía. El material de clase no se incluye. La referencia temática figura en CREDITS.txt.

## Internacionalización

Mantener una sola aplicación con identificadores estables para las estructuras, preguntas y progreso. Separar interfaz, textos de modelos y bancos por idioma y cargar solo el paquete elegido, conservándolo para uso sin conexión. No duplicar activos 3D, cuentas ni compras. Antes de activar inglés se requiere traducir y revisar enunciados, distractores y explicaciones, validar las claves y medir tiempos de arranque por idioma. Esta edición se distribuye en español.
