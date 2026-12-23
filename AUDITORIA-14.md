# FR-HumanBody3D · Auditoría técnica de la edición 14

## Cobertura comprobada

El inventario [geometry.tsv](geometry.tsv) registra 68 archivos GLB, 3.109 mallas y 3.031 identificadores de piezas. Las mallas incluyen vistas alternativas y una versión ligera de la piel. Las cantidades no equivalen a estructuras anatómicas únicas. El inventario [references.tsv](references.tsv) distingue referencias de superficie, contactos estimados y guías sin marcador.

La comprobación con `node tools/audit_geometry.mjs` decodifica los archivos, valida coordenadas finitas, índices, dimensiones no nulas, asociación a fichas y disponibilidad de las piezas de cada uno de los 91 territorios. Las dimensiones en milímetros corresponden a la caja envolvente del modelo. No se han contrastado con medidas clínicas individuales. Una asociación válida tampoco certifica que la etiqueta sea médicamente correcta. No se hizo una revisión independiente por un anatomista.

## Hallazgos y cambios

- Ocultar la piel también excluye cejas, cabello y vello púbico. Deshacer recupera la selección. La vista general femenina simplificada conserva las dimensiones máximas de la malla original con una diferencia inferior a 1,2 mm por eje. Estudiar la piel por separado utiliza la malla de resolución completa.
- Oído. La membrana timpánica, la cadena de huesecillos, la tuba, la cóclea y el vestíbulo ya tenían geometría. Se añadieron vistas por lado, nueve relieves auriculares, el VIII par, sus dos divisiones y la cuerda del tímpano. Los relieves son parches, no una reconstrucción continua del cartílago. El utrículo, el sáculo, los canales semicirculares y el órgano espiral no se ofrecen como piezas independientes.
- Boca. La vista inferior del paladar reúne ambos maxilares, los palatinos, el paladar blando y la úvula. El paladar duro se estudia mediante sus huesos, sin separar cada lámina o apófisis. La segunda vista reúne lengua, encías, glándulas y conductos.
- Microscopia. Las transiciones enlazan escenas de escala local. Los cortes y las células son ilustraciones tridimensionales. La escala entre escenas no es métrica. Los créditos en [CREDITS](docs/CREDITS.txt) documentan los depósitos y las aproximaciones. La miosina S1 carece de cadenas laterales resueltas en los datos usados. La acetilcolina es una conformación calculada.
- El control de integridad cubre todos los archivos indexados. No comprende la segmentación manual de cada tejido ausente, una auditoría clínica de cada sistema ni la validación de cada pregunta o toma de TC.

## Medición local reproducible

Chromium, SwiftShader, 390 × 844, sin service worker. Se abrió cada edición con un contexto limpio y se ejecutó la misma secuencia. Se midió el tiempo hasta dos solicitudes de fotograma consecutivas después de cada acción, con los archivos servidos por HTTP local. Una ejecución de referencia, sin dispositivo físico.

| Acción | v13 | v14 |
|---|---:|---:|
| Abrir cuerpo femenino | 887 ms | 632 ms |
| Ocultar piel por primera vez | 4869 ms | 3307 ms |
| Desactivar digestivo | 2434 ms | 1902 ms |
| Deshacer | 2562 ms | 2248 ms |

Los GLB solicitados al abrir la vista femenina pasaron de 28.510.740 a 8.668.988 bytes. La primera retirada de la piel todavía requiere cargar los modelos internos. El rendimiento varía según la GPU, el navegador y la red.

## Revisión de la alineación femenina y del sistema visual

La superficie VH_F_skin tenía el origen cerca del tronco, mientras que el esqueleto y el sistema visual compartían una referencia próxima a los pies. Se aplicó una traslación de 4, 770 y 139 mm en los ejes X, Y y Z del visor, respectivamente, y se reajustó el cabello. La altura relativa del centro de la esclera en la caja de la piel es del 92,88 % en el modelo masculino y del 92,93 % en el femenino. La prueba detecta desplazamientos grandes. No garantiza el registro fino de cada párpado o de cada órgano entre especímenes diferentes.

Cada órbita incorpora cuatro músculos rectos, dos oblicuos, el elevador del párpado y la tróclea. Los dos últimos se distinguen de los seis motores del globo. En el modelo femenino se añadieron regiones cutáneas orientativas y una vista bilateral de la mama que permite estudiar lobulillos y conductos con respecto al plano pectoral. Se empleó una representación esquemática de la mama, con pectorales de referencia común. Falta una segmentación específica del mismo espécimen femenino para correlación clínica.
