# FR-HumanBody3D · revisión 16 de prueba

**Estado pendiente de validación.** No usar para diagnóstico, enseñanza de procedimientos invasivos, planificación quirúrgica ni mediciones clínicas. La instalación de prueba utiliza otro identificador en Android y otro puerto local en Windows. No hereda los perfiles del sitio web.

## Cambios y cómo verificarlos

1. En Cuerpo Humano 3D, elegir el modelo femenino, activar la piel y girar alrededor del cráneo. La cubierta capilar se genera con una sola corona ajustada por intersecciones sobre la superficie VH_F y comparte el borde posterior con la caída del cabello. Su tamaño pasa de 441 884 a 365 848 bytes. Es un recurso cosmético. El peso del archivo no mide el tiempo de renderizado.
2. En el sistema urinario femenino, comparar la posición renal con las capas musculares. La corrección aproxima los centros de las cajas de ambos riñones a la referencia BodyParts3D. Se conserva la geometría renal y se interpola el desplazamiento de cada uréter hasta la pelvis. En la muestra izquierda, el mínimo de distancia proyectada según la normal de la piel pasó de 20,4 a 51,7 mm. En la derecha pasó de 47,24 a 43,79 mm. Es una adaptación de especímenes distintos. La prueba no mide contacto con la pared muscular ni valida la conexión vascular. No se modificaron la vejiga ni la uretra.
3. En linfático, abrir Drenaje axilar o Drenaje inguinal para cada lado. Seleccionar los grupos ganglionares de cada ruta. El orden es orientativo. No se dibujaron vasos entre posiciones inferidas. En el plexo braquial, comparar las ramas de cada fascículo. El mediano aparece en dos recorridos porque tiene dos raíces.
4. Desde la exploración interna del cardiomiocito, abrir ADN y elegir uno de los doce pares de 1BNA. Las distancias corresponden a pares donante-aceptor, en angstroms. Los contactos propuestos se basan en identidad y distancia entre átomos pesados. No se han resuelto los átomos de hidrógeno ni se simula dinámica molecular.
5. En TC, activar Selección múltiple, elegir dos músculos disponibles y cambiar de corte o plano. Se conserva un color por referencia hasta seis. El color se muestra en los cortes con máscara para esa referencia. Limpiar marcas retira todas. Hay 47 entradas musculares, algunas agrupadas o parciales, entre 155 etiquetas. No se agregaron contornos sin segmentación de origen.
6. En Mi perfil, consultar la política y los términos. Probar el borrado con un alias desechable. Verificar que un alias distinto bloquea la confirmación. El borrado elimina los datos propios y referencias vinculadas en este dispositivo. La política detalla las excepciones.

## Reproducción y límites de las pruebas

- Ejecutar `npm run build`, `node tools/check.mjs`, `node tools/audit_geometry.mjs`, `node tools/continuity.mjs` y `node tools/check_tracks.mjs`. Los inventarios están en geometry.tsv y continuity.tsv. El muestreo de proximidad no acredita permeabilidad vascular. Se detectan huecos de 10,655 mm entre la división posterior inferior y el fascículo posterior y de 7,068 mm entre este y el nervio axilar en ambos lados.
- Ejecutar `blender -b -P tools/renal_check.py` sobre los archivos entregados. El script de registro se aplica una vez al modelo previo. La prueba toma el punto más cercano en la piel y proyecta el vector sobre su normal. No es una prueba de inclusión volumétrica.
- Con Chromium y Playwright, ejecutar los scripts Python test_review, test_head, test_routes, test_references y test_atlas de tools. Los ensayos usan estado local de prueba para recorrer funciones premium. El emulador de recursos APK en Chromium no comprueba WebView en un teléfono real.

## Impedimentos para publicación

Faltan modelos registrados y revisados del rostro, ojos, mama, grasa superficial, pectoral mayor, uretra y vulva. Pendientes los colectores linfáticos, trayectos venosos completos, fascículos lateral y medial del plexo, contornos musculares adicionales y revisión molecular. La estructura 1MYS es una referencia de miosina de pollo a nivel de carbonos alfa. No sustituye una estructura humana completa. La exactitud de estructuras y modelos requiere revisión especializada.

También faltan el contacto público, validación legal, pruebas reales de Android y Windows, presupuesto de rendimiento en equipos de referencia, revisión independiente de seguridad, identidad de firma de producción y los trámites de tiendas. Apple requiere una compilación propia. Consultar SEGURIDAD-16.md.
