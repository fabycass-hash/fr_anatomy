# FR-HumanBody3D · 19 · revisión técnica

Edición de prueba. Las distancias corresponden a los archivos distribuidos y requieren contraste anatómico independiente. Los datos del informe 18 son históricos. Los TSV de geometría, topología y proximidad se regeneraron.

## Vías urinarias

Se reconstruyó el eje longitudinal por centros de anillos transversales y se sumaron las distancias consecutivas. Las dimensiones de la caja espacial se muestran aparte al seleccionar una pieza en el visor. El botón Medir corresponde a distancia recta.

| Medida | Resultado |
|---|---:|
| Eje masculino anterior | 158,2 mm |
| Eje masculino corregido | 159,9 mm |
| Eje femenino corregido | 35,3 mm |
| Altura de la malla femenina anterior y actual | 39,43 y 35,43 mm |
| Distancia del extremo vesical masculino a la superficie | <0,01 mm |
| Distancia del extremo distal masculino a la superficie del glande | <0,01 mm |
| Distancia del extremo vesical femenino a la superficie | 0,048 mm |
| Proximidad mínima uréter y riñón femeninos, derecha e izquierda | 0,003 y 0,077 mm |

Se corrigió la prolongación proximal masculina de 5,3 mm dentro de la vejiga y se adaptó el extremo distal a la superficie inferior del glande. El cambio combinado aumentó la longitud total. Se reemplazó también la malla discordante en uri.glb. La posición del meato es una estimación sobre la superficie. En el modelo femenino el extremo distal se sitúa anterior al conducto vaginal. No se ha segmentado el vestíbulo. La proximidad renal no garantiza continuidad del sistema colector.

## Otros controles

El ciático y el fibular común derechos muestran centros de contorno separados por aproximadamente 0,01 mm. Los diámetros de las secciones difieren. No se desplazaron las ramas basándose en el espacio entre paredes. Se mantienen como pendientes la verificación individual de los territorios neurovasculares, la anatomía vulvar y vesical detallada, el pectoral femenino específico y las superficies y el líquido sinoviales. El filtro de cortes comunes usa las segmentaciones existentes. Faltan músculos en la TC. El relieve visual es procedural y no representa una medición histológica.

Para comprobar la edición, ejecutar los controles de AUDITORIA-18.md y luego blender -b -P tools/verify19.py -- /tmp/frmesh. Para reconstruir las mallas, ejecutar tools/pelvis19.py con Blender sobre las coordenadas de la versión 18, antes de regenerar los datos de revisión.
