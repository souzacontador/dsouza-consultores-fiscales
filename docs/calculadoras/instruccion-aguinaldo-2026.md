# Instrucción: Calculadora de aguinaldo 2026 e ISR

Acordada con el titular el 2026-12-08; ese día se agregaron «Días a descontar» y la remuneración mensual estimada. Publicada ese día (commit `e94e141`). Los botones «Nuevo cálculo», «Limpiar resultados» y «Exportar resultados» (secciones 4 y 5) se publicaron el 2026-12-08 con aprobación del titular.

## 1. Objetivo

Un solo archivo HTML (HTML5, CSS y JavaScript) que calcule el aguinaldo completo o proporcional y la retención de ISR por la opción del art. 174 del RLISR, sin subsidio para el empleo, para un trabajador o una plantilla de hasta 500, y cuyos cálculos y exportaciones se procesen en el navegador, de modo que los datos de nómina permanezcan en el dispositivo. Publicada en el sitio, abrirla requiere conexión; no se envía ningún dato.

- Archivo fuente: `content/calculadoras/aguinaldo-2026.html`
- Publicación: `/calculadoras/aguinaldo-2026/`
- Título: `Calculadora de aguinaldo 2026 e ISR`
- Descripción (literal): `Calcule el aguinaldo completo o proporcional y estime la retención de ISR con el método opcional del artículo 174 del Reglamento de la Ley del ISR. El cálculo se realiza sin aplicar el subsidio para el empleo. Calcule un caso individual o cargue una plantilla de hasta 500 trabajadores. Descargue los resultados en Excel, PDF o CSV.`

## 2. Contexto y fundamento

| Dato | Valor | Fuente |
|---|---|---|
| Aguinaldo mínimo | 15 días; proporcional si no cumplió el año | LFT art. 87 |
| Exención general | 30 días (se entiende en UMA) | LISR art. 93, fr. XIV y XV; Decreto DOF 27-01-2016, transitorio tercero |
| Exención trabajador de salario mínimo | Aguinaldo mínimo de ley | LISR art. 93, fr. I y II; criterio informativo del SAT, minuta con Síndicos del Contribuyente 10-06-2026, planteamiento 11 |
| Retención opcional | 5 fracciones | RLISR art. 174 |
| No retención al salario mínimo | Solo si en el mes únicamente percibe un salario mínimo | LISR art. 96 |
| Tarifa mensual 2026 | 11 renglones | Anexo 8 RMF 2026, apartado B.V, DOF 28-12-2025 |
| UMA 2026 diaria | 117.31 | DOF 09-01-2026 |
| Salario mínimo 2026 | 315.04 general; 440.87 ZLFN | DOF 09-12-2025 |

Referencias de cálculo del titular: `Aguinaldos2026.xls` (días) y `Opcion2026 pago Aguinaldo.xls` (art. 174).

Tarifa (límite inferior, límite superior, cuota fija, % sobre excedente):

```
[0.01, 844.59, 0.00, 1.92]
[844.60, 7168.51, 16.22, 6.40]
[7168.52, 12598.02, 420.95, 10.88]
[12598.03, 14644.64, 1011.68, 16.00]
[14644.65, 17533.64, 1339.14, 17.92]
[17533.65, 35362.83, 1856.84, 21.36]
[35362.84, 55736.68, 5665.16, 23.52]
[55736.69, 106410.50, 10457.09, 30.00]
[106410.51, 141880.66, 25659.23, 32.00]
[141880.67, 425641.99, 37009.69, 34.00]
[425642.00, null, 133488.54, 35.00]
```

## 3. Reglas de cálculo

### 3.1 Datos por trabajador

| Campo | Obligatorio | Valor por omisión |
|---|---|---|
| `codigo` Código de empleado | En Individual solo para exportar (sin él se ve el resultado); en Plantilla, sí. Texto; conserva ceros iniciales; letras, números, espacio, `- _ . /`; máx. 20 | — |
| `nombre` Nombre del trabajador (opcional) | No | vacío |
| `ingreso` Fecha de ingreso | No | vacío = se cuenta desde el 1 de enero |
| `calculo` Fecha de cálculo del aguinaldo | No | 2026-12-31 |
| `ultimo` Último día laborado | No | vacío = hasta la fecha de cálculo |
| `diasCapturados` Días capturados | No | vacío = se calculan con fechas; si se capturan (0 a 365) sustituyen a las fechas |
| `diasDescontar` Días a descontar | No | vacío = 0; entero entre 0 y los días por fechas; no se combina con `diasCapturados` |
| `sueldo` (en pantalla, según el periodo: «Sueldo mensual», «Sueldo semanal» o «Cuota diaria»; en Individual el periodo va antes) | Sí, mayor que 0 | — |
| `periodo` mensual, semanal o diario | No | mensual |
| `diasAguinaldo` | No | 15 |
| `normal` Remuneración normal del mes | No | mensual: el sueldo; semanal o diario: salario diario × 30.4 |
| `exencionPrevia` Exención de gratificaciones ya aplicada en 2026 | No; número ≥ 0 | vacío = 0 |

Nota del campo (literal): «Parte exenta de otras gratificaciones ya aplicada al trabajador en 2026. Se resta del tope de 30 días. No incluya prima vacacional ni PTU: tienen su propio tope (LISR art. 93, fr. XIV).»

No se capturan ni exportan RFC, CURP ni NSS.

**Fecha incompleta o no válida (captura individual).** Bloquea el cálculo y la exportación mientras siga así. Mensaje: «[Nombre del campo]: completa día, mes y año con una fecha válida o borra el campo.»; «o borra el campo» se omite en «Fecha de cálculo del aguinaldo» (no está marcada como opcional en pantalla).

**Días considerados = 0** (capturados en 0, o todos descontados; Individual y Plantilla). Aviso informativo, sin bloquear cálculo ni exportación: «Los días considerados son 0; por ello, el aguinaldo y el ISR son $0.00. Verifica los días capturados o descontados.»

### 3.2 Datos generales (editables)

Base para exentos: `uma` (por omisión) o `sm` (salario mínimo). Zona del salario mínimo: `zlfn` (por omisión) o `general`. UMA 117.31, SM general 315.04, SM ZLFN 440.87. Tarifa mensual editable con botón para restaurar.

**Marca de parámetros modificados.** Se activa si la tarifa, la UMA o alguno de los salarios mínimos difiere del precargado 2026 (la base de exentos y la zona no cuentan). Texto: «Cálculo con parámetros modificados respecto de los precargados 2026: [lo que cambió]. Verifica que sean los vigentes.» Va en pantalla (bajo Datos generales y junto a los resultados), bajo el encabezado del PDF y en «Observaciones» de cada renglón de Excel y CSV. No bloquea ni cuenta como aviso de fila.

**Notas en pantalla.** «¿Cómo se redondea?» bajo «Desglose paso a paso» (también en el PDF individual): a centavos el bruto, la parte exenta, el monto gravable, el ISR, el neto, el paso 1 y los dos importes de la tarifa; la tasa se corta a 4 decimales (ver 3.6). Remuneración normal (nota del campo y de Plantilla): vacía = sueldo si es mensual, salario diario × 30.4 si es semanal o diario; un 0 capturado se usa como 0.

**Presentación.** Sección plegable «Cómo se calcula y fuentes oficiales» (fórmula, fecha de corte contra fecha de pago y enlaces oficiales revisados el 2026-12-08). Junto a la fecha de cálculo: es la fecha de corte, no la de pago, y «El aguinaldo debe pagarse antes del 20 de diciembre». Hasta 700 px, las tablas de tarifa y plantilla se muestran como fichas; hasta 899 px aparece «Ver resultado».

**Salario mínimo mensual.** El tope mensual (diario × 365 ÷ 12: 13,409.80 ZLFN; 9,582.47 general) coincide con el resolutivo CUARTO de la resolución de salarios mínimos, DOF 09-12-2025.

**Tope de la exención con salario mínimo (decisión del titular, 2026-12-08).** Se conserva: salario diario (sueldo mensual ÷ 30) × hasta 15 días × proporción, sin limitarlo a 15 salarios mínimos. No se localizó fundamento que decida entre ambas lecturas de la LISR art. 93, fr. I.

### 3.3 Aguinaldo

1. Fin = `ultimo` si se capturó; si no, `calculo`. `ultimo` debe estar entre el 1 de enero del año de `calculo` y `calculo`.
2. Inicio = el más reciente entre `ingreso` y el 1 de enero del año de `calculo`.
3. Días = fin − inicio + 1 (inclusive), tope 365. Si inicio > fin: error. Aritmética de fechas en UTC.
4. Días finales = días por fechas − `diasDescontar`. Si el descuento excede los días por fechas: error en la fila.
   Si hay `diasCapturados`, días finales = ese valor; si además hay un descuento mayor que 0: error en la fila.
5. Proporción = días / 365.
6. Salario diario = mensual / 30, semanal / 7, o el diario.
7. **Bruto = redondear2(salario diario × días de aguinaldo × proporción)**.

### 3.4 Trabajador de salario mínimo

SM de la zona = `S`. Es trabajador de salario mínimo si: mensual ≤ redondear2(S × 365 / 12); semanal ≤ redondear2(S × 7); diario ≤ S.

### 3.5 Parte exenta

- Salario mínimo: `exento = min(bruto, redondear2(salario diario × min(díasAguinaldo, 15) × proporción))`. Con 15 días o menos, todo el aguinaldo queda exento.
- Los demás: `exento = min(bruto, max(0, redondear2(redondear2(30 × base) − exencionPrevia)))`, donde base = UMA o `S` según el selector.
- La exención ya aplicada no reduce la exención del trabajador de salario mínimo (decisión del titular, 2026-12-09); se avisa que no se restó.
- `gravable = redondear2(bruto − exento)`.

### 3.6 Retención (art. 174 RLISR), con los redondeos de la hoja de referencia

Decisión del titular (2026-12-08): la página, el PDF y las exportaciones dan los mismos resultados que su hoja «Opcion2026 pago Aguinaldo.xls». Sustituye al «redondeo solo al final». El art. 174 no fija regla de redondeo.

Si gravable ≤ 0: paso1, diferencia, tasa e ISR son 0. Si no:

1. `paso1 = redondear2(gravable / 365 × 30.4)`
2. `baseII = paso1 + normal` (normal sin redondear); `isrII = redondear2(tarifa(baseII))`
3. `isrIII = redondear2(tarifa(normal))`
4. `diferencia = isrII − isrIII`
5. `tasa = INT(diferencia / paso1 × 10000) / 10000` (se corta a 4 decimales, no se redondea); si la diferencia es 0, tasa 0
6. **`isr = redondear2(tasa × gravable)`**
7. **`neto = redondear2(bruto − isr)`**

`tarifa(x)`: si x ≤ 0, 0. Si no, tomar el último renglón con límite inferior ≤ x: cuota fija + (x − límite inferior) × % / 100. En el primer renglón, igual que la hoja, el porcentaje se aplica a toda la base: cuota fija + x × % / 100.

Para igualar a Excel, estos redondeos y el corte de la tasa evalúan el número con 15 cifras significativas, y la retención recibe `bruto − exento` sin volver a redondear.

**Diferencias deliberadas con la hoja:** la regla de salario mínimo y la exención ya aplicada (3.5), que la hoja no tiene, y la siguiente. Si una base cae entre el límite superior de un renglón y el inferior del siguiente (por ejemplo 7,168.515), la hoja suma los dos renglones y puede dar un ISR negativo. La calculadora usa solo el renglón inferior.

La tasa se muestra en por ciento con 2 decimales.

### 3.7 Avisos por trabajador (no detienen el cálculo)

- Trabajador de salario mínimo: "Trabajador de salario mínimo: exento el aguinaldo de ley (LISR art. 93, fr. I)."
- Salario mínimo con ISR > 0: "El art. 96 de la LISR no permite retener a quien en el mes únicamente percibe un salario mínimo; valore si aplica."
- Sueldo inferior al mínimo de la zona (mensual < S × 30; semanal < S × 7; diario < S, con tolerancia de medio centavo): "Sueldo inferior al salario mínimo de la zona: verifique la zona o la jornada."
- Días de aguinaldo < 15: "Menos de 15 días de aguinaldo: inferior al mínimo del art. 87 de la LFT."
- Año de la fecha de cálculo distinto de 2026: "Los valores precargados son de 2026."
- Código repetido en la plantilla: "Código de empleado repetido."
- Salario mínimo con exención ya aplicada > 0: "La exención ya aplicada no se restó: es un trabajador de salario mínimo y su aguinaldo de ley sigue exento."
- Los demás, con exención ya aplicada mayor que el tope: "La exención ya aplicada (X) es mayor que el tope de 30 días (Y): no queda exención disponible."
- Trabajador de salario mínimo con gravable > 0 y exento menor que min(bruto, max(0, 30 × UMA − exención ya aplicada)): "Con la fracc. XIV (30 días en UMA) el exento sería mayor; valore el criterio aplicable."
- Fecha de cálculo anterior al 31 de diciembre, sin último día laborado ni días capturados: "El aguinaldo se proporciona solo hasta la fecha de cálculo; para un trabajador activo use el 31 de diciembre."

- Descuento mayor que 0: "Se descontaron N días: verifique que la ausencia proceda. La incapacidad temporal por riesgo de trabajo (accidente o enfermedad de trabajo) es tiempo computable y no se descuenta." En la tabla, además, "Verifique si procede" bajo la celda.

Guía en pantalla (criterio orientativo, no texto expreso de ley): habitualmente se descuentan faltas injustificadas y permisos sin goce; es tiempo computable la incapacidad temporal por riesgo de trabajo, sea accidente o enfermedad de trabajo (decisión del titular; apoyo por inferencia en LFT 473 y 491), y tampoco se descuentan periodos pre y posnatales, vacaciones, descansos ni festivos; son discutibles la incapacidad por enfermedad general y otras suspensiones.

Notas fijas de la pantalla:
- Junto a la zona: "La zona se aplica a todos los trabajadores; calcule por separado los de otra zona."
- Junto a la base, siempre visible: el texto de 3.8.
- Junto a la remuneración normal: "Incluya todo el ingreso ordinario regular del mes (RLISR art. 174, fr. II)."

La tarifa editada se valida (límites inferiores ascendentes, el primero ≤ 0.01, cifras no negativas); si es inválida se muestra el error y no se calcula.

### 3.8 Nota de «Base para exentos» (siempre visible; se resalta al elegir `sm`)

"Por el Decreto de desindexación (DOF 27-01-2016, transitorio tercero), la referencia al salario mínimo para la exención se entiende en UMA. Use salario mínimo solo bajo su propio criterio."

## 4. Pantalla

- Una sola página, sin navegación. En pantallas de 1024 px o más, ocupa el alto de la ventana con desplazamiento interno por paneles. En celular y tableta, desplazamiento vertical normal.
- Pestañas **Individual** y **Plantilla**. Panel de **Datos generales y tarifa** plegable.
- Aviso siempre visible (literal): "Cálculo conforme a la opción del artículo 174 del RLISR, sin subsidio para el empleo. Verifica la tarifa del artículo 96 y la UMA vigentes antes de pagar o timbrar."
- Junto a la tarifa: "Verifica esta tarifa contra la vigente antes de usarla en un caso real."
- Con periodo diario, junto a «Cuota diaria»: "Remuneración ordinaria mensual estimada: cuota × 30.4 = importe." Si se captura la remuneración real del mes, esa se usa para el ISR y se indica. En la tabla se muestra bajo la celda del sueldo.
- **Individual:** formulario; resultado en vivo con bruto, exento, gravable, tasa, ISR y neto, y el desglose paso a paso visible. Sin código se muestra el resultado y «Para exportar, capture el código de empleado.»
- Bajo el neto, una línea de supuestos: «Zona: … · Días considerados: … · Base de exención: … · ISR: art. 174 del RLISR, sin subsidio.» (con salario mínimo la base es «aguinaldo de ley de salario mínimo (LISR art. 93, fr. I)»; si se restó exención previa, se indica).
- Debajo, el límite: «Límite de salario mínimo: $13,409.80 mensuales ($440.87 × 365 ÷ 12). Este sueldo lo rebasa. Cuota diaria usada: $X (sueldo mensual ÷ 30).» (variantes semanal y diaria; «no lo rebasa» cuando aplica). También va en el PDF individual.
- **Plantilla:** tabla editable; botones Agregar fila, Pegar datos, Importar CSV, Descargar plantilla (más las acciones de 4.1). Máximo 500 filas, informando cuántas se descartan. Paginación de 50 filas. Totales de todas las filas válidas: bruto, exento, gravable, ISR y neto; se indica cuántas filas con error quedan fuera. Botón "Ver" por fila para el desglose completo. Se muestran código y, si existe, nombre. Las filas totalmente vacías se ignoran. Arriba, destacada: «Zona para todas las filas: … · Base de exentos: …». Dice «Acepta hasta 500 trabajadores.» De inicio muestra solo código, fecha de ingreso, sueldo, periodo, días de aguinaldo, bruto, exento, ISR, neto, observaciones y acciones; el botón «Ver todas las columnas» muestra el resto y, mientras tanto, se avisa qué columnas ocultas tienen datos. La tarifa se muestra completa, sin desplazamiento interno.
- Al editar una celda solo se recalcula esa fila y los totales, sin perder el foco.
- Pie: "Fundamento: LFT art. 87; LISR arts. 93 y 96; RLISR art. 174; Decreto DOF 27-01-2016 (UMA); Anexo 8 RMF 2026, B.V (DOF 28-12-2025). Trabajadores de salario mínimo: LISR art. 93, fr. I; en el mismo sentido, minuta del SAT con Síndicos del Contribuyente, 10-06-2026 (informativa)."

### 4.1 Acciones (en las dos modalidades; solo afectan a la activa)

- **Nuevo cálculo:** borra datos, resultados, avisos y errores, y restaura los valores por omisión. Pide confirmación, dentro de la página (no con la ventana del navegador), si hay datos. Conserva los datos generales y la tarifa. Sustituye a «Vaciar».
- **Limpiar resultados:** oculta resultados, avisos y errores y conserva lo capturado. Los resultados siguen ocultos aunque se edite o se importe, hasta pulsar **Calcular** (botón que aparece en ese momento).
- **Exportar resultados:** Excel (.xlsx), PDF y CSV. Habilitado solo con resultados vigentes (individual válido, o al menos una fila válida) y sin valores inválidos en UMA o salario mínimo.
- Archivos: `aguinaldo-2026-<código>.<ext>` o `aguinaldo-2026-plantilla.<ext>`.

## 5. Exportaciones y CSV

### 5.1 Plantilla de carga y pegado

Orden de columnas (el nombre va al final para poder omitirlo):

`Código de empleado, Fecha de ingreso, Fecha de cálculo, Último día laborado, Días capturados, Sueldo, Periodo, Días de aguinaldo, Remuneración normal, Nombre del trabajador (opcional), Días a descontar, Exención ya aplicada`

- Las columnas 11 y 12 se agregaron al final: las cargas de 9 a 11 columnas siguen funcionando. Sin encabezado, para usarlas se dejan las anteriores aunque vayan vacías.
- Separador: tabulador, coma o punto y coma, con comillas. Con encabezado se asignan columnas por nombre (sin distinguir mayúsculas ni acentos) y se ignoran las demás; sin encabezado, por posición.
- Fechas `dd/mm/aaaa` o `aaaa-mm-dd`. Números con o sin `$` y comas de millares. Un dato inválido produce error en la fila; nunca se sustituye en silencio.
- Se lee UTF-8 y, si falla, Windows-1252. El código `="000125"` se lee como `000125`. Se ignora la fila cuyo código es `TOTALES`.
- La plantilla descargable trae dos filas inventadas (códigos 000125 y 000126) y la pantalla indica: "En Excel, escriba el código con apóstrofo inicial ('000127) para conservar los ceros."

### 5.2 Exportación (sin nombre)

`Código de empleado, Fecha de ingreso, Fecha de cálculo, Último día laborado, Sueldo, Periodo, Días de aguinaldo, Remuneración normal, Días por fechas, Días capturados, Días descontados, Días finales, Aguinaldo bruto, Parte exenta, Monto gravable, Tasa de retención (%), ISR a retener, Neto a pagar, Exención ya aplicada, Observaciones`

Con `Días capturados`, «Días por fechas» y «Días descontados» van vacíos.

UTF-8 con BOM, separador coma, CRLF, código como `="000125"` (campo CSV `"=""000125"""`), fechas dd/mm/aaaa, números sin separador de millares, renglón final `TOTALES`. Ningún otro campo puede iniciar fórmula de Excel.

### 5.3 Excel (.xlsx)

Las mismas 20 columnas del CSV; encabezado fijo con filtros; código como texto; importes como número con formato `#,##0.00`; fechas como fecha. En carga masiva, un renglón en blanco y los totales con fórmulas SUMA. El individual no lleva totales. Las filas con error se excluyen y la pantalla informa cuántas.

### 5.4 PDF (tamaño carta, descarga directa)

- Individual: código, datos generales, los importes y la tasa, el límite de salario mínimo, datos del cálculo (con la exención ya aplicada), desglose paso a paso, avisos, aviso general y fundamento.
- Plantilla: código, días finales, aguinaldo bruto, parte exenta, parte gravada, ISR retenido e importe neto; encabezado en cada página, «Página X de Y», totales al final, número de filas con error excluidas y número de filas con avisos.

En ninguna exportación aparece el nombre.

## 6. Restricciones

- Sin dependencias externas (el .xlsx y el PDF se generan con código propio): ni CDN, ni fuentes web, ni peticiones de red. Sin guardar datos (sin localStorage ni cookies).
- Datos capturados nunca se insertan con `innerHTML`.
- Dentro de `<script>` y `<style>` no deben aparecer los textos literales `<body`, `</body>` ni `</head>`.
- Solo datos inventados en ejemplos y pruebas.
- Colores del sitio: #0A2540, #00B8D9, #00738A, #F5A623, #F3F7FA, #52657A, #E2E9F0, #E5484D. Fuente del sistema.
- Responsivo desde 360 px; la página no se desplaza en horizontal (solo la tabla dentro de su contenedor).

## 7. Interfaz del motor (para pruebas)

El primer `<script id="motor">` no usa el DOM y termina con `if (typeof module !== 'undefined') module.exports = Motor;`.

- `Motor.TARIFA_2026`: arreglo de la sección 2.
- `Motor.GENERAL_2026`: `{base:'uma', zona:'zlfn', uma:117.31, smGeneral:315.04, smZlfn:440.87, tarifa}`.
- `Motor.redondear2(n)`, `Motor.tarifa(x, tabla)`.
- `Motor.isr174(gravable, normal, tabla)` → `{paso1, baseII, isrII, isrIII, diferencia, tasa, isr}` (tasa como fracción; isr redondeado).
- `Motor.calcular(t, g)` con los campos de 3.1 (cadenas o números; fechas `aaaa-mm-dd`) → `{ok, errores:[], avisos:[], esSalarioMinimo, dias, proporcion, salarioDiario, normal, bruto, exento, gravable, paso1, baseII, isrII, isrIII, diferencia, tasa, isr, neto, diasPorFechas, diasDescontados, normalCapturada, exencionPrevia, limiteSM, salarioMinimoZona}`.
- `Motor.textoLimiteSM(resultado)` → la línea del límite de salario mínimo. `Motor.FALTA_CODIGO` → mensaje de código obligatorio.
- `Motor.parseNumero(s)` → número, `null` si vacío, `NaN` si inválido.
- `Motor.parseFecha(s)` → `aaaa-mm-dd`, `''` si vacío, `null` si inválido.
- `Motor.importar(texto)` → `{filas:[t], descartadas:n}` con máximo 500 filas; en fechas válidas guarda `aaaa-mm-dd`, y si el dato es inválido conserva el texto original.
- `Motor.exportar(lista, g)` → cadena CSV completa, con BOM.
- `Motor.tabla(lista, g)` → filas calculadas y totales (base común de las tres exportaciones).
- `Motor.xlsx(lista, g, {totales})`, `Motor.pdfListado(lista, g, meta)`, `Motor.pdfIndividual(resultado, g, pasos, meta)` → `Uint8Array`.

## 8. Criterios de calidad

1. Con tarifa 2026: `isr174(6480.70, 9577.216)` da tasa 10.87 % e ISR 704.45, como la hoja de referencia.
2. Sueldo mensual 6,000, ingreso 2026-03-01, 15 días: 306 días y bruto 2,515.07.
3. Salario mínimo ZLFN (diario 440.87), 15 días, año completo: bruto 6,613.05, todo exento, ISR 0.
4. Código `000125` idéntico en plantilla, pantalla y CSV.
5. Nombre vacío o columna omitida: se calcula igual.
6. Los totales son la suma exacta al centavo de las filas válidas.
7. 500 filas cargan, se editan y exportan sin trabarse.
8. Abre desde `file://` sin errores en consola y sin peticiones de red.
9. Legible a 375, 768, 1366 y 1920 px.
10. Año completo con 10 días a descontar: 355 días finales. Descuento mayor que los días por fechas, no entero o junto con días capturados: error en la fila.
11. Sueldo mensual 30,000 con exención ya aplicada de 1,000: parte exenta 2,519.30.

## 9. Formato de salida

1. El archivo HTML fuente y su copia publicada con la barra del sitio.
2. Tarjeta en la sección Calculadoras.
3. Informe en el chat: qué se hizo, pruebas con resultados, límites conocidos y fundamento.
4. **Commit y push solo con la aprobación del titular.**
