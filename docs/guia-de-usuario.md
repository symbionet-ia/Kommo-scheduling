# Guía de usuario: Carga masiva de turnos

Esta herramienta pasa a Kommo los turnos que cargás en la planilla de Google Sheets. Por cada fila crea una tarjeta (lead) en **Embudo turnos**, en la etapa **Leads Entrantes**, con el contacto ya vinculado.

La carga se hace solo cuando tocás **Cargar en Kommo**. Escribir en la planilla no envía nada desde esta herramienta.

## 1. Antes de empezar

Necesitás:

- Permiso para editar la planilla **ENVIO MASIVO DE TURNOS**.
- El enlace de la herramienta. Si no lo tenés, pedíselo a la persona responsable.
- Acceso a Kommo para revisar las tarjetas creadas.

## 2. Completar la planilla

Usá únicamente la pestaña **HOJA CONECTADA CON KOMMO**, la primera de abajo a la izquierda. Las demás pestañas, como **Prueba**, no se leen.

Empezá en la fila 2, justo debajo de los títulos, y cargá un turno por fila.

| Columna | Título | Cómo se ve | Dónde aparece en Kommo |
| --- | --- | --- | --- |
| A | Zona | 9A | Contacto, campo Zona |
| B | Nombre | Ana Pérez | Nombre del contacto |
| C | Barrio | Nueva Córdoba | Contacto, campo Barrio |
| D | Direccion | Av. Hipólito Yrigoyen 500, Córdoba | Contacto, campo Direccion |
| E | Depto | Dpto 3B | Contacto, campo Depto |
| F | Telefono* | +5493510000000 | Contacto, Teléfono oficina |
| G | Semana | 2 | Lead, campo Semana |
| H | Observaciones | Tocar timbre | Contacto, campo Observaciones |

### Formato de cada columna

La herramienta manda a Kommo lo que hay en cada celda, sin corregirlo. Por eso conviene respetar estos formatos. Todos los ejemplos son inventados.

| Columna | Qué escribir | Formato de celda en Google Sheets |
| --- | --- | --- |
| A · Zona | `9A` | Texto sin formato |
| B · Nombre | `Ana Pérez` | Texto sin formato |
| C · Barrio | `Nueva Córdoba` | Texto sin formato |
| D · Direccion | `Av. Hipólito Yrigoyen 500, Córdoba` | Texto sin formato |
| E · Depto | `Dpto 3B` | Texto sin formato |
| F · Telefono* | `5493510000000` | Formato de número personalizado `+#` |
| G · Semana | `2` | Automático, con la lista desplegable |
| H · Observaciones | `Tocar timbre` | Texto sin formato |

### A · Zona

- Escribí el código de la zona con el número y la letra en mayúscula, todo junto: `9A`, `9B`.
- Evitá espacios, guiones o palabras de más, como `9 A`, `9-A` o `Zona 9A`.
- Cargá una sola zona por fila.

### B · Nombre

- Escribí el nombre y el apellido del contacto: `Ana Pérez`.
- Si hace falta, podés sumar la empresa o una aclaración, separada con una barra o entre paréntesis: `Ana Pérez / EMPRESA SA` o `Ana Pérez (o Juan Gómez)`.
- Todo lo que escribas acá pasa a ser el nombre del contacto en Kommo.

### C · Barrio

- Escribí el nombre del barrio: `Nueva Córdoba`.
- Si hace falta aclarar la localidad o la zona, sumala después de un guion: `Barrio Ejemplo - La Calera`.
- Escribí cada barrio siempre de la misma manera, para que sea fácil encontrarlo en Kommo.

### D · Direccion

- Escribí la calle y la altura, y si la tenés, la ciudad: `Av. Hipólito Yrigoyen 500, Córdoba`.
- También sirve la dirección copiada de Google Maps o un código de ubicación de Maps, como `JPW3+Q2J Córdoba`.
- Si no tenés la dirección completa, cargá lo que sepas. El departamento, la manzana y el lote van en la columna E.

### E · Depto

- Escribí el dato que ubica la vivienda dentro de la dirección: `Dpto 3B`, `Dúplex A`, `Mza 12 Lote 5`.
- Si no corresponde o no lo sabés, dejá la celda vacía. Evitá poner `-`, `0` o `no tiene`, porque eso se carga tal cual en Kommo.

### F · Telefono*

- Escribí **solo los 13 números, todos juntos y sin el signo +**: `5493510000000`. La planilla agrega el `+` y muestra `+5493510000000`.
- El número se arma así: `54` (Argentina) + `9` (celular) + código de área sin el 0 + número sin el 15. Entre el código de área y el número tiene que haber 10 dígitos. Por ejemplo, el celular `0351 15 000-0000` se escribe `5493510000000`.
- Cargá un solo teléfono por celda. Si hay otro, anotalo en Observaciones.
- Después de escribirlo, seleccioná la celda y mirá la barra de arriba de la planilla. Si aparece un `=` delante del número, borralo y volvé a escribirlo sin el `+`. Con ese `=`, el teléfono llega a Kommo sin el `+`, aunque en la planilla se vea bien.

| Incorrecto | Por qué |
| --- | --- |
| `3510000000` | Falta el `549` del principio. |
| `54903510000000` | Sobra el 0 del código de área. |
| `549351150000000` | Sobra el 15. |
| `54 9 351 000-0000` | Tiene espacios y un guion. |
| `+5493510000000` escrito a mano | Google Sheets puede guardarlo con un `=` adelante y el `+` se pierde al cargar. |
| `5493510000000 / 5493510000001` | Hay dos teléfonos en la misma celda. |

### G · Semana

- Elegí el número de la lista desplegable: 0, 1, 2, 3, 4, 11, 22, 33 o 44.
- Va un solo número, sin texto. Usá `2` y evitá formas como `Semana 2` o `2 y 3`.

### H · Observaciones

- Escribí en texto libre las indicaciones para la visita o la facturación: `Tocar timbre dos veces`.
- Si no hay nada para aclarar, dejá la celda vacía.
- Evitá empezar con `=`, `+` o `-`, porque Google Sheets puede tomarlo como una fórmula.
- Si anotás una fecha, acompañala con texto, por ejemplo `Visitar el 15/03`. Una fecha sola puede llegar a Kommo con otro formato.

### Cómo revisar o corregir el formato de una celda

El formato de celda es la configuración que le dice a Google Sheets cómo tratar lo que escribís. Casi toda la planilla ya está preparada, pero algunas celdas, sobre todo en Observaciones, tienen otro formato. Si un dato se ve raro, corregilo así:

1. Seleccioná las celdas, sin incluir los títulos de la fila 1.
2. Abrí el menú **Formato → Número**.
3. Para las columnas A, B, C, D, E y H, elegí **Texto sin formato**.
4. Para la columna F, elegí **Formato de número personalizado**, escribí `+#` y tocá **Aplicar**.
5. Para la columna G, elegí **Automático**. Si falta la lista desplegable, copiá una celda de esa columna que la tenga y usá **Pegado especial → Solo validación de datos**.
6. Si el dato ya estaba escrito y se había transformado, borralo y escribilo de nuevo.

El texto sin formato evita que Google Sheets cambie lo que escribís. Por ejemplo, impide que `1/2` se convierta en una fecha o que `02` pierda el cero.

### Reglas para completar

- **Dejá los títulos de la fila 1 como están.** Si cambiás el nombre de alguno, la herramienta toma esa fila como un turno más.
- **Respetá el orden de las columnas.** No las muevas, agregues ni borres, porque la herramienta reconoce cada dato por su posición. Lo que escribas desde la columna I en adelante se ignora.
- **Conservá el nombre de la pestaña.**
- **No dejes filas vacías.** La lectura termina en la primera fila vacía y todo lo que esté debajo queda afuera.
- **Teléfono:** respetá siempre el formato de la columna F. Otra aplicación depende de que llegue como `+549` seguido de 10 dígitos.
- **Campos vacíos:** podés dejar vacíos los datos que no tengas, como Depto u Observaciones, y cargar direcciones incompletas. Esos campos quedan igual en Kommo. La herramienta no controla que los datos estén completos.
- **Pegá valores.** Si copiás desde otra planilla, usá **Pegado especial → Solo valores** (Ctrl+Shift+V). Así conservás el formato del teléfono y evitás traer fórmulas, que pueden leerse mal.
- **Máximo:** 500 filas por carga.

## 3. Cargar los turnos en Kommo

1. Abrí la herramienta. Si nadie la usó en un rato, puede tardar alrededor de un minuto en abrir.
2. Verificá que arriba diga **Cuenta conectada**.
3. Tocá **Leer planilla**. Este paso solo muestra los datos y todavía no envía nada.
4. Revisá la tabla. Confirmá que la cantidad de filas listas para cargar sea la que esperás y que los teléfonos empiecen con `+`. Si algo está mal, corregilo en la planilla y volvé a tocar **Leer planilla**.
5. Tocá **Cargar en Kommo** una sola vez y esperá a que termine. Mientras trabaja, los botones quedan deshabilitados.
6. Revisá la sección **Resultado**, debajo de la tabla.

La herramienta envía exactamente lo que ves en la tabla. Si cambiaste la planilla después de leerla, tocá **Leer planilla** de nuevo antes de cargar.

## 4. Revisar el resultado

Arriba del resultado vas a ver un mensaje como **3 de 3 filas quedaron en Kommo**. Debajo hay una línea por cada fila:

- **Fila 2 · Lead 12345678:** la fila se cargó. El número identifica la tarjeta en Kommo.
- **Lead 12345678 · Kommo la unió con una tarjeta existente:** Kommo combinó esa fila con una tarjeta que ya tenía.
- **Fila 3 · Kommo no devolvió esta fila:** Kommo no confirmó esa fila. Buscala en Kommo antes de volver a enviarla.

En Kommo, abrí **Embudo turnos** y mirá **Leads Entrantes**. La tarjeta aparece con un título automático, del estilo `Lead #12345678`, y adentro está el contacto con sus datos. Si una automatización de Kommo la movió, buscala en las otras etapas o por el nombre o el teléfono del contacto.

## 5. Evitar duplicados

**La herramienta no recuerda qué filas ya enviaste.** Cada vez que tocás **Cargar en Kommo**, vuelve a mandar todas las filas de la tabla, aunque las hayas cargado antes.

Después de cada carga exitosa:

1. Borrá el contenido de las filas cargadas en **HOJA CONECTADA CON KOMMO**, sin tocar los títulos. Seleccioná las celdas y apretá Suprimir, así se conserva el formato. Si querés guardar un registro, copialas antes a otra pestaña.
2. Recargá la página de la herramienta para vaciar la tabla.

Si solo se cargaron algunas filas, dejá en la planilla únicamente las que faltan, empezando desde la fila 2, y repetí el proceso.

Coordiná con el equipo para que dos personas no carguen las mismas filas al mismo tiempo.

## 6. Problemas frecuentes

| Qué ves | Qué hacer |
| --- | --- |
| No puedo editar la planilla | Fijate con qué cuenta de Google entraste. Si es la correcta, pedí acceso de edición. |
| **Falta el token de Kommo** | Avisá a la persona responsable. Podés leer la planilla, pero **Cargar en Kommo** queda deshabilitado. |
| **No pude conectar con Kommo** | Recargá la página. Si sigue, pasale el mensaje completo a la persona responsable. |
| **Kommo rechazó el token** | Avisá a la persona responsable. Hay que renovar el acceso a Kommo. |
| **No encontré estos campos en Kommo**, **No encontré el embudo** o **No encontré la etapa** | Alguien cambió la configuración de Kommo. Avisá a la persona responsable. |
| **No pude leer la Google Sheet** | Esperá un momento y probá de nuevo. Si sigue, avisá a la persona responsable. |
| **No encontré la hoja** | Revisá que la pestaña se llame exactamente `HOJA CONECTADA CON KOMMO`. |
| **Esta hoja no tiene filas para cargar** | Revisá que la fila 2 tenga datos. |
| Faltan filas en la tabla | Buscá una fila vacía en el medio, subí las filas de abajo y volvé a leer. |
| La fila 1 de la tabla tiene los títulos | Dejá los títulos exactamente como en la tabla de la sección 2. |
| Un teléfono aparece sin `+` | Seleccioná la celda. Si en la barra de arriba aparece un `=`, borralo y escribí solo los números. Si no, aplicá el formato `+#` como se explica en la sección 2. |
| Aparece `[object Object]` o una fecha rara | Reemplazá esa celda por su valor escrito a mano. |
| **Esta carga admite hasta 500 filas** | Dividí la carga en tandas de hasta 500 filas. |
| Otro mensaje en rojo después de tocar **Cargar en Kommo** | Revisá en Kommo qué se creó antes de reintentar. En cargas de más de 50 filas puede haberse creado una parte. Si el error sigue, mandáselo a la persona responsable. |
| Los botones quedan bloqueados o la página no responde | Recargá la página. Si estabas cargando, revisá en Kommo qué se creó antes de volver a enviar. |
| Una fila figura como cargada pero no la ves en Kommo | Buscá en Kommo por el número de lead, el nombre o el teléfono. Si no aparece, pasale el número de lead a la persona responsable. |
| Se crearon tarjetas duplicadas | Borralas desde Kommo. La herramienta no puede deshacer una carga. |
| Aparecen tarjetas sin haber tocado **Cargar en Kommo** | Avisá a la persona responsable. Puede seguir activo el widget anterior de Google Sheets. |

## 7. Cuidados

- La planilla tiene datos personales de clientes. No la compartas fuera del equipo.
- No cambies la configuración para compartir la planilla. La herramienta necesita poder abrirla con el enlace.
- La herramienta no pide contraseña. No compartas su enlace con personas ajenas al equipo.
