# FR-HumanBody3D 21 · Evaluación

Las mallas combinan referencias de diferentes individuos y esquemas propios. Esta edición es educativa y requiere validación anatómica independiente.

## Recorridos

En Cuerpo Humano 3D seleccionar el territorio «Paladar y orofaringe». El paladar duro conserva las porciones óseas de maxilares y palatinos. Se ajustaron el velo, la úvula y el contorno faríngeo. La superficie que antes se prolongaba hacia las mejillas se dividió en una pared faríngea y un revestimiento oral lateral aproximado. El límite de la división es didáctico. Los mínimos de vértice a superficie entre velo y palatinos son de 0,47 y 0,64 mm. No representan el espesor de una estructura.

En el modelo femenino, abrir «Útero y unión cervicovaginal», «Tubas uterinas y ovarios» y «Vulva y periné · esquema». Las diez mallas que compartían el nombre Útero se distinguen por sus identidades en el Human Reference Atlas. El cuerpo y las paredes son representaciones complementarias que pueden solaparse. Para inspeccionar una pieza usar Aislar. Se ajustó el asa ileal femenina que atravesaba el fondo del útero. Se conserva la segmentación original de la vagina y su unión con el cuello.

La vulva comprende genitales externos. Los labios, el vestíbulo, el glande, el cuerpo y los pilares del clítoris, los bulbos y los dos orificios son aproximaciones propias. El esquema permite distinguir sus relaciones generales y no representa todas las estructuras perineales. Al ocultar la piel se retiran los labios de la boca, los labios vulvares, el glande del clítoris y los anexos cutáneos. El cuerpo y los pilares permanecen en la capa profunda. El territorio de la vulva muestra el esquema completo sin la envoltura corporal.

## Controles y límites

Se analizaron 3.485 mallas de 85 archivos, incluidas alternativas. Se actualizaron las tablas de topología, contactos, contornos y terminaciones. Véase AUDITORIA-20.md para el método. El ensamblaje de esta edición se calcula con las fuentes de reemplazo Regions21 e IleumF. La malla del íleon femenino presenta una arista de multiplicidad superior a dos. No se detectaron autointersecciones entre caras sin vértices comunes en las 17 piezas de Regions21, ni cruces de vasos o nervios con el paladar blando o la orofaringe. Los contactos no prueban continuidad funcional.

Quedan por revisar contactos del revestimiento oral con molares, mandíbula y vasos, y de la vagina con la pelvis y elementos pudendos. Persisten diferencias de registro de los muslos y el periné. Las relaciones vasculares y nerviosas de todo el cuerpo no cuentan con verificación clínica individual.

## Reproducción

Para regenerar las mallas se usa tools/regions21.py en Blender sobre las coordenadas de la revisión 20. Para verificar los archivos actuales se ejecutan los controles de AUDITORIA-20.md y además los siguientes, sustituyendo la ruta por el mismo directorio de coordenadas de la edición actual.

```sh
blender -b --python-exit-code 1 -P tools/check21.py -- /tmp/mesh21
python tools/test_regions21.py
```
