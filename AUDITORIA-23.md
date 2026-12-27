# FR-HumanBody3D 23 · Edición de evaluación

En Inicio elige Estudiar estructuras y abre una región. El catálogo completo requiere Premium. Gira, amplía, selecciona desde la lista y aísla una pieza. En Miembros puedes elegir lado y sistema. La prueba completa recorre cada objetivo del conjunto elegido una sola vez. También puedes repasar únicamente los errores del intento. La sesión se cierra al salir del modelo.

## Alcance

El catálogo contiene 236 vistas con 3911 objetivos sumados entre ellas. Una estructura puede aparecer en varias vistas. El recuento no equivale al número de estructuras anatómicas distintas. Las piezas bilaterales cuentan una vez y el listado de reparos usa puntos orientativos. La tercera columna de catalogo23.tsv indica los objetivos por vista. El banco se genera localmente con nombres de la región y prioridad por sistema y grupo. Las vistas pequeñas pueden tener menos de cuatro alternativas.

En el atlas general, al ocultar la sustancia blanca se descubre una aproximación geométrica de la sustancia gris. El despiece de referencia de la médula incluye C1 a S4. Levels23 representa los 31 segmentos en un esquema de espaciado uniforme. Section23 explica astas, comisura, conducto, raíces, ganglio, nervio y ramos en relieve. No reproduce todas las variaciones regionales ni cada raicilla. PlexusMap23 ilustra la disposición típica de C5–T1 y se complementa con la vista de trayectos. Retina23 resume cinco clases celulares. Los esquemas no permiten mediciones clínicas.

Se consultaron las secciones de médula y nervios de los apuntes facilitados y la tabla de trayectos del miembro superior. No se ha cotejado cada detalle con ediciones de Rouvière, Gray y Netter. Persisten las limitaciones anatómicas de las fuentes anteriores. Las comprobaciones de software no certifican proporciones ni exactitud clínica y no se ha hecho una revisión visual individual de todos los objetivos.

## Verificación reproducible

- npm run build y node tools/check.mjs comprueban la compilación, referencias y contenido.
- node tools/check_study23.mjs comprueba nombres, presencia de opciones y recursos. python tools/test_catalog23.py abre las vistas en Chromium y verifica las piezas disponibles.
- python tools/test_study23.py comprueba selección, pruebas y ocultación de la sustancia blanca aislada y en conjunto. python tools/test_atlas.py recorre sistemas y territorios.
- node tools/cloud23.mjs usa un servidor simulado. El enlace remoto permanece desactivado. migration23.sql es una propuesta para revisión, sin ejecutar. Antes de comercializar se requiere autorización en servidor para suscripciones, revisión de políticas y datos existentes, pruebas de aislamiento con cuentas reales, revisión de licencias y validación anatómica especializada. El acceso local de evaluación no es un control de licencias de producción.
