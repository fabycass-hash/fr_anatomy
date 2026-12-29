# FR-HumanBody3D 25 · Edición para evaluación docente

## Alcance

242 lecciones con 750 enunciados escritos y 70 objetivos visuales. La biblioteca de test, los reintentos y el repaso deliberado pueden reutilizar contenidos. El control de unicidad comprueba enunciados normalizados, identificadores de casos y objetivos visuales. No excluye que dos situaciones clínicas evalúen conceptos relacionados.

El recorrido central alterna localización, denominación, relaciones espaciales, aplicación e integración. Las guías ilustradas de fundamentos e histología terminan con una pregunta aplicada. El nivel de dificultad es una propuesta curricular pendiente de calibración con estudiantes.

## Anatomía clínica

Cada fila clínica comienza por el índice desde cero del registro de Case_topic.json. El identificador MedPix, el código de una imagen y el número de registro desde uno aparecen en la devolución. Son resúmenes docentes de hallazgos publicados con preguntas propias. Una consecuencia hipotética no constituye un desenlace documentado. No se distribuyen imágenes de los pacientes. Los distractores se mezclan en la aplicación. En el archivo de revisión la primera alternativa es la clave.

Los bloques de cinco seminarios cubren localización, relaciones regionales, mecanismos, correlación radiológica y quirúrgica e integración multisistémica. Cada seminario tiene diez registros distintos y exige ocho respuestas correctas. Se conserva el historial previo. Las claves nuevas evitan dar por aprobados los seminarios con el avance clínico anterior.

## Reproducción y límites

Descargar el JSON identificado en CREDITS.txt y ejecutar `python tools/cases25.py Case_topic.json`. El compilador comprueba el SHA-256 y evita reutilizar los registros o sus identificadores de imágenes. Ejecutar `node tools/check.mjs` y `python tools/test_cases25.py` con Chromium y Playwright. El segundo ensayo recorre las 250 respuestas correctas y un intento con siete aciertos.

Antes de uso sumativo o comercial, revisar las claves y los distractores con docentes, validar los derechos de uso, pilotar la dificultad y la discriminación por ítem, y revisar el punto de corte. El material no constituye asesoría clínica.
