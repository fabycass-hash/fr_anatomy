# FR-HumanBody3D 24 · Evaluación personal

En Estudiar → Reparos anatómicos el centro del anillo indica la referencia aproximada. Al girar hasta el lado opuesto se oculta el anillo. Volver al reparo repone la cámara. Los puntos existentes no son segmentaciones de las superficies y requieren revisión anatómica individual.

Al identificar una estructura, la vista automática muestrea rayos hacia su superficie y atenúa las superficies que se interponen. El muestreo puede omitir obstáculos pequeños. Capas vecinas permite elegir opacas, semitransparentes o muy tenues en los modelos con enfoque. En los esquemas generales se conserva el conjunto.

Práctica interactiva ofrece Toca y Reconoce por región. En las primeras dos etapas visuales de las unidades 3D se alternan los objetivos de localización e identificación. Las lecciones del propietario están abiertas para inspección sin temporizador ni eliminación por errores. Los intentos siguen registrando resultados. Los demás perfiles siguen la progresión ordinaria. Se retiraron clasificaciones, duelos, amistades, clubes y aula. No se purgaron los datos antiguos. Los perfiles locales no garantizan aislamiento frente a quien controle el dispositivo.

## Transición propuesta de diez días

1. Días 1 y 2. Respaldar y ensayar restauración en un entorno de ensayo. Revisar licencias comerciales, datos históricos y consentimientos. Crear proyectos separados y configurar gestión de secretos de servidor.
2. Días 3 y 4. Aplicar en ensayo supabase.sql, migration23.sql y migrations/024_personal.sql en ese orden para una instalación nueva. En una existente revisar primero migraciones aplicadas. No importar roles ni credenciales locales. Asociar el perfil mediante inicio de sesión verificado y consentimiento. Cargar únicamente progreso propio y preferencias validadas. Probar altas, bajas, borrado y restauración.
3. Días 5 y 6. Sustituir la autorización local por permisos del servidor. Implementar actualización condicional por revisión y resolución de conflictos de sincronización. Procesar recibos, renovaciones, revocaciones y reembolsos en backend mediante App Store Server API y Google Play Developer API. Verificar firmas e idempotencia. La tabla store_access guarda una referencia opaca. Mantener las claves fuera del cliente.
4. Días 7 y 8. Configurar CDN para GLB versionados, caché, límites por usuario, pool de conexiones y métricas sin información personal. Ensayar tráfico realista y picos crecientes con 10 000 perfiles. Medir concurrencia, errores, latencia p95 y costes. Definir límites de escalado y practicar reversión.
5. Días 9 y 10. Probar dispositivos reales y compras en sandbox, firma de producción, TestFlight y canal interno Android. Revisar privacidad, eliminación, fichas de tiendas y validación académica. Decidir si procede migrar según resultados. El calendario no garantiza aprobación.

## Evidencia y límites

La prueba local tools/migration24.mjs en PostgreSQL embebido PGlite 0.6.4 crea 10 000 perfiles ficticios y verifica permisos de tres identidades y acceso anónimo, revisiones, bloqueo de cambios a suscripciones y eliminación en cascada. No mide usuarios concurrentes ni capacidad de producción. La configuración remota sigue desactivada. La migración no se ha aplicado a un servidor real. No se publicaron compras ni una versión para iOS.
