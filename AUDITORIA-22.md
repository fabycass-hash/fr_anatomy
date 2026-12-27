# FR-HumanBody3D 22 · Evaluación

En Cuerpo Humano 3D, elige el sistema muscular. Busca platisma o abre las disecciones «Trapecio por porciones» y «Occipitofrontal y aponeurosis epicraneal». Comprueba ambos lados y alterna entre cuerpos. La porción descendente parte de la región superior y la ascendente de la inferior.

Las fichas omiten campos técnicos y el botón Contexto. Las atribuciones se conservan en CREDITS.txt. Algunas referencias regionales tienen únicamente nombre, grupo o término latino. Las acciones e inserciones se resumen con fines de estudio.

## Alcance geométrico

El registro usa las superficies regionales de Z-Anatomy, con una transformación inicial común y un campo de desplazamiento suavizado para cada superficie corporal. Se conservan los identificadores de selección. Cada archivo nuevo contiene doce piezas musculares cerradas y una aponeurosis en dos mitades. Los controles de topología de estas piezas no detectaron contornos abiertos, aristas múltiples ni triángulos degenerados.

geometry.tsv y topology18.tsv incluyen también archivos fuente y variantes. contacts20.tsv enumera intersecciones de triángulos en los ensamblajes. Los contactos incluyen inserciones, capas internas de la superficie corporal y posibles solapamientos indebidos. Persisten contactos del platisma con la superficie femenina y de las piezas posteriores con el occipital, entre otros. No se deben inferir espesores, distancias clínicas ni exactitud anatómica a partir de estos resultados. Quedan pendientes la revisión especializada de esas interfaces y la validación individual de las siluetas y proporciones de los demás sistemas.
