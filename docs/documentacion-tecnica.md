# Documentación técnica: Carga masiva de turnos

Aplicación web que lee turnos de una planilla de Google Sheets y crea en Kommo un lead con su contacto vinculado por cada fila. Reemplaza al widget de Google Sheets de Kommo y busca replicar su comportamiento.

Criterio de diseño: por pedido del negocio, la carga replica el comportamiento del widget. No corrige datos, no completa campos vacíos y no agrega validaciones ni reglas de duplicados propias. Conviene consultar antes de cambiar eso.

Para el uso diario, ver la [guía de usuario](guia-de-usuario.md), que también se publica dentro de la aplicación en `/guia`.

## Resumen

| Aspecto | Detalle |
| --- | --- |
| Stack | Next.js 16 (App Router), React 19, TypeScript, Tailwind CSS 4, shadcn/ui sobre Base UI |
| Lectura de planillas | `exceljs`, sobre una exportación `.xlsx` de Google Sheets |
| Kommo | API v4, token de larga duración de una integración privada |
| Persistencia | Ninguna. No hay base de datos ni estado en el servidor |
| Hosting | Render (web service Node.js) |
| Autenticación de usuarios | Ninguna |

## Arquitectura

```mermaid
sequenceDiagram
    participant U as Navegador
    participant S as Servidor Next.js
    participant G as Google Sheets
    participant K as Kommo API v4

    U->>S: GET /api/status
    S->>K: pipelines y campos personalizados
    S-->>U: estado de la conexión
    U->>S: POST /api/preview
    S->>G: export?format=xlsx
    S-->>U: filas leídas
    U->>S: POST /api/import (filas)
    S->>K: pipelines y campos personalizados
    S->>K: POST /api/v4/leads/complex (lotes de 50)
    S-->>U: resultado por fila
```

## Estructura del proyecto

```
render.yaml                      Definición del servicio para Render
docs/                            Documentación
src/
  app/
    layout.tsx                   Layout raíz y metadatos
    page.tsx                     Página principal; monta ImportForm
    guia/page.tsx                Guía de usuario renderizada desde docs/
    api/
      status/route.ts            Verifica token, embudo y campos
      preview/route.ts           Lee la planilla
      import/route.ts            Crea los leads en Kommo
  components/
    import-form.tsx              Interfaz de carga (componente de cliente)
    ui/                          Componentes de shadcn/ui
  lib/
    sheet.ts                     Descarga la planilla y elige la pestaña
    excel.ts                     Convierte la hoja en filas
    kommo.ts                     Cliente de Kommo y armado de payloads
    request-guard.ts             Rechaza pedidos cross-site
    guide.ts                     Lee la guía de usuario en Markdown
```

## Configuración

### Variables de entorno

| Variable | Obligatoria | Descripción |
| --- | --- | --- |
| `KOMMO_ACCESS_TOKEN` | Sí, para cargar | Token de larga duración de Kommo. Se recortan espacios y un prefijo `Bearer `. |
| `NODE_VERSION` | Opcional, en Render | `22` en `render.yaml` |

Sin token, la aplicación arranca y permite leer la planilla, pero `/api/import` responde 503.

### Valores fijos en el código

| Valor | Archivo | Constante |
| --- | --- | --- |
| ID de la planilla | `src/lib/sheet.ts` | `SPREADSHEET_ID` |
| Nombre de la pestaña | `src/lib/sheet.ts` | `SHEET_NAME` |
| Subdominio de Kommo | `src/lib/kommo.ts` | `SUBDOMAIN` |
| Embudo (nombre e ID) | `src/lib/kommo.ts` | `PIPELINE_NAME`, `PIPELINE_ID` |
| Etapa (nombres alternativos) | `src/lib/kommo.ts` | `STATUS_NAMES` |

## Desarrollo local

Requiere Node.js 20.9 o superior (se recomienda 22).

```bash
npm ci
echo "KOMMO_ACCESS_TOKEN=tu_token" > .env
npm run dev
```

La aplicación queda en `http://localhost:3000`. Los archivos `.env*` están excluidos de git. Si la aplicación ya estaba corriendo, reiniciala después de crear el `.env`.

| Comando | Uso |
| --- | --- |
| `npm run dev` | Servidor de desarrollo |
| `npm run lint` | ESLint |
| `npx tsc --noEmit` | Chequeo de tipos |
| `npm run build` | Build de producción |
| `npm start` | Sirve el build |

**Atención:** en local se usa la misma planilla y la misma cuenta de Kommo que en producción. No hay entorno de pruebas, así que cualquier carga crea leads reales.

`next.config.ts` tiene activados `cacheComponents` y `partialPrefetching`. Antes de cambiar rutas, consultá la documentación de la versión instalada en `node_modules/next/dist/docs/`. En particular, no agregues exports como `runtime` o `dynamic`; `/api/status` usa `await connection()` para ejecutarse en cada pedido.

## Lectura de la planilla

`readConnectedSheet()` en `src/lib/sheet.ts`:

1. Descarga `https://docs.google.com/spreadsheets/d/<ID>/export?format=xlsx` sin credenciales y sin caché. Por eso la planilla tiene que estar compartida como **Cualquier persona con el enlace: Lector**.
2. Si Google responde con error o con HTML (la página de inicio de sesión), falla con un mensaje.
3. Busca la pestaña por nombre y copia el valor y el formato numérico de las columnas A a H a un libro nuevo.
4. Llama a `readTurnos()`.

Se usa `.xlsx` y no `.csv` porque el `+` del teléfono viene del formato de celda `+#`.

`readTurnos()` en `src/lib/excel.ts`:

- Es genérica: acepta libros con varias hojas y elige la primera con encabezado y datos. `readConnectedSheet()` siempre le pasa una sola.
- Lee las columnas A a H **por posición**.
- Ignora filas vacías iniciales. La primera fila con contenido se saltea solo si los ocho títulos coinciden con `HEADERS`, sin distinguir mayúsculas, tildes, asteriscos ni espacios en los extremos. Si alguno difiere, esa fila se importa como dato.
- Corta en la primera fila completamente vacía posterior.
- Convierte cada celda a texto y recorta espacios.
- Si la celda es numérica y su formato empieza con `+`, antepone `+`. Un formato con comillas (`"+"#`) no se reconoce.
- `rowNumber` es el número de fila en la planilla.
- Formatos predominantes en la planilla, que se conservan sin cambios por pedido del negocio: `@` en A, C, D y E; automático en B; `+#` en F; automático con lista desplegable en G; contabilidad en H, con algunas celdas en otros formatos.
- No valida campos obligatorios ni formatos.

## Integración con Kommo

### Resolución de embudo y campos

`loadFieldMap()` consulta Kommo en cada llamada a `/api/status` y `/api/import`, sin caché:

1. `GET /api/v4/leads/pipelines`. Busca el embudo por nombre y, si no lo encuentra, por ID.
2. Elige la etapa de tipo `1` (leads entrantes) y, si no hay, la busca por los nombres de `STATUS_NAMES`.
3. `GET /api/v4/leads/custom_fields` y `GET /api/v4/contacts/custom_fields`, de a 250 y hasta 10 páginas.
4. Busca los campos por nombre exacto y, si no hay coincidencia, ignorando mayúsculas y tildes. Para el teléfono busca `Teléfono oficina` y, si no existe, el campo con código `PHONE`.
5. Si falta algún campo, falla e indica cuáles.

### Mapeo

| Columna | Entidad | Campo en Kommo |
| --- | --- | --- |
| Zona | Contacto | `Zona` |
| Nombre | Contacto | `name` |
| Barrio | Contacto | `Barrio` |
| Direccion | Contacto | `Direccion` |
| Depto | Contacto | `Depto` |
| Telefono* | Contacto | Teléfono oficina |
| Semana | Lead | `Semana` |
| Observaciones | Contacto | `Observaciones` |

### Payload

`leadPayload()` arma un elemento por fila para `POST /api/v4/leads/complex`:

```json
{
  "pipeline_id": 8618663,
  "status_id": 67834371,
  "request_id": "2",
  "custom_fields_values": [
    { "field_id": 111, "values": [{ "value": "2" }] }
  ],
  "_embedded": {
    "metadata": {
      "category": "forms",
      "form_id": "carga-masiva-turnos",
      "form_name": "Carga masiva de turnos",
      "form_page": "https://docs.google.com/spreadsheets/",
      "form_sent_at": 1798000000
    },
    "contacts": [
      {
        "name": "Contacto de ejemplo",
        "custom_fields_values": [
          { "field_id": 222, "values": [{ "value": "+5491100000000", "enum_code": "WORK" }] }
        ]
      }
    ]
  }
}
```

Los IDs de campos y los datos del ejemplo son ficticios.

- `_embedded.metadata` se envía cuando la etapa es de tipo `1`. Kommo lo exige para crear leads en esa etapa.
- No se envían nombre de lead, etiquetas ni responsable. Kommo asigna un título del estilo `Lead #<id>`.
- Los campos personalizados vacíos se omiten. El `name` del contacto se envía siempre.
- Todos los valores se envían como texto.
- Para el teléfono se elige la opción de oficina (`WORK`) y se envía su `enum_code`, o su `enum_id` si no tiene código. Si no se encuentra, se usa `enum_code: "WORK"`.
- Si un campo es de tipo `smart_address`, se envía con `enum_code: "address_line_1"`.

### Envío por lotes

`createLeads()` envía lotes de 50 (el máximo de Kommo para este endpoint) con una pausa de 250 ms entre lotes. Kommo limita a 7 pedidos por segundo. Cada respuesta se asocia a su fila por `request_id` y, si no hay coincidencia, por posición. Una fila sin respuesta queda con `ok: false`.

- Si Kommo rechaza un lote, por ejemplo con un 400 de validación, se rechaza el lote entero y el proceso se detiene. Los lotes anteriores quedan creados y la API responde 502 sin detallarlos.
- No hay reintentos automáticos.
- Los errores incluyen hasta cinco detalles de `validation-errors`.

## API interna

### `GET /api/status`

| Código | Cuerpo |
| --- | --- |
| 200 | `{ "configured": false, "message": "..." }` si no hay token |
| 200 | `{ "configured": true, "pipelineId": 8618663, "statusId": 67834371 }` |
| 502 | `{ "configured": true, "error": "..." }` |

Sirve como chequeo rápido de salud de la integración.

### `POST /api/preview`

Sin cuerpo. Responde 200 con `{ "sheetName": "...", "rows": [TurnoRow] }` o 400 con `{ "error": "..." }`.

### `POST /api/import`

Cuerpo: `{ "rows": [TurnoRow] }`, con `rowNumber`, `zona`, `nombre`, `barrio`, `direccion`, `depto`, `telefono`, `semana` y `observaciones`.

| Código | Cuerpo |
| --- | --- |
| 200 | `{ "results": [{ "rowNumber", "ok", "leadId", "contactId", "merged", "error" }] }` |
| 400 | Sin filas o más de 500 |
| 500 | Cuerpo que no es JSON válido |
| 503 | Falta el token |
| 502 | Error de Kommo |

Las rutas POST responden 403 si el encabezado `Sec-Fetch-Site` está presente y no es `same-origin` ni `none`.

## Interfaz

`src/components/import-form.tsx` consulta el estado al montar, guarda en memoria las filas leídas y las reenvía tal cual a `/api/import`. Después de cargar, la tabla sigue disponible y el botón se puede volver a usar. Si `merged` es verdadero, avisa que Kommo unió la fila con una tarjeta existente. `contactId` no se muestra.

### Guía de usuario

`/guia` se genera en el build a partir de `docs/guia-de-usuario.md`, así que ese archivo es la única fuente y cualquier cambio requiere un nuevo despliegue. El lector de `src/lib/guide.ts` admite títulos (`#` a `###`), párrafos de una sola línea, listas, tablas, negrita y código en línea. Otros elementos de Markdown, como enlaces, se verían como texto plano. El acceso desde la página principal abre otra pestaña para no perder las filas leídas.

## Despliegue en Render

El servicio se creó como Web Service desde el panel de Render, sobre la rama `main`. `render.yaml` sirve de referencia para recrearlo:

- Build: `npm ci --include=dev && npm run build` (`--include=dev` hace falta para compilar TypeScript y Tailwind).
- Start: `npm start`. Next.js toma el puerto de la variable `PORT` que define Render.
- Plan `free`: el servicio se suspende tras unos 15 minutos sin uso y el primer pedido puede demorar cerca de un minuto.

El servicio en producción se llama `kommo-scheduling`. Como se creó a mano, manda la configuración del panel y editar `render.yaml` no lo modifica. Si el repositorio está conectado por GitHub y el despliegue automático está activo, cada push a `main` lo publica. Si no, se publica desde **Manual Deploy → Deploy latest commit**.

Para volver atrás, usá **Rollback** en Render o revertí el commit en `main`.

### Verificación después de desplegar

1. `GET /api/status` devuelve `configured: true` con `pipelineId` y `statusId`.
2. **Leer planilla** muestra las filas esperadas.
3. Si cambió el mapeo o el payload, cargá una sola fila de prueba, revisala en Kommo y borrala.

## Operación

### Renovar el token de Kommo

El token vence en la fecha elegida al generarlo y Kommo lo muestra una sola vez. Cuando vence, `/api/status` responde 502 con `Kommo rechazó el token`. Hace falta un usuario administrador de Kommo.

1. En Kommo, entrá a **Ajustes → Integración** (`/settings/widgets/`) y abrí la integración privada de esta herramienta (nombre sugerido: `Carga masiva de turnos`).
2. En la pestaña **Llaves y alcances**, tocá **Generar token de larga duración** y elegí el vencimiento. El token es un texto largo que empieza con `eyJ`; la clave secreta y el ID de integración no sirven.
3. En Render, abrí el servicio, andá a **Environment** y reemplazá `KOMMO_ACCESS_TOKEN`.
4. Guardá con **Save, rebuild, and deploy** y verificá `/api/status`.
5. Revocá el token anterior en Kommo si seguía vigente.

Para recrear la integración: integración privada, acceso **Todos**, URL de redireccionamiento y webhook vacíos, sin código personalizado y con **Control de duplicados** y **Fuentes múltiples** sin tildar.

### Cambiar de planilla

1. Reemplazá `SPREADSHEET_ID` (el tramo entre `/d/` y `/edit` de la URL) y, si hace falta, `SHEET_NAME`.
2. Compartí la planilla nueva como lector para cualquiera con el enlace.
3. Conservá los mismos títulos y el formato `+#` en la columna de teléfono.

### Agregar o cambiar una columna

Creá antes el campo en Kommo y después actualizá:

- `src/lib/excel.ts`: `HEADERS`, el largo fijo de 8 en `rowValues` y el armado de filas en `readTurnos`.
- `src/lib/sheet.ts`: el límite de 8 columnas al copiar.
- `src/lib/kommo.ts`: `TurnoRow`, `FieldMap`, `loadFieldMap` y `leadPayload`.
- `src/components/import-form.tsx`: `TurnoRow` y la tabla.
- Ambas guías en `docs/`.

### Diagnóstico

La aplicación no escribe logs propios. Los errores se devuelven en la respuesta y se muestran en pantalla. En los logs de Render solo aparecen el arranque y los errores no controlados.

| Síntoma | Causa probable |
| --- | --- |
| `Kommo rechazó el token` | Token vencido, revocado o mal copiado |
| `No encontré estos campos en Kommo` | Campo renombrado o eliminado |
| `No encontré el embudo` | Embudo renombrado y con otro ID, o eliminado |
| `No encontré la etapa` | La etapa de leads entrantes está desactivada en el embudo |
| Error de validación 400 | Un valor no es compatible con el tipo del campo, por ejemplo un select |
| `No pude leer la Google Sheet` | Se quitó el acceso por enlace |
| `[object Object]` o fechas largas en la vista previa | Fórmulas o celdas con formato de fecha (ver limitaciones) |
| Un lead informado no aparece | Revisar si el resultado indica que Kommo lo unió con otra tarjeta y las automatizaciones del embudo |
| Duplicados sin haber cargado | El widget anterior de Google Sheets sigue activo en Kommo |

## Limitaciones conocidas

- **Sin autenticación.** Cualquiera con la URL puede leer la planilla y crear leads. `request-guard.ts` solo frena pedidos desde otros sitios en un navegador; no impide llamadas directas.
- **`/api/import` confía en el cliente.** No vuelve a leer la planilla ni valida la forma de las filas.
- **Sin deduplicación ni idempotencia.** Reenviar crea los leads otra vez, salvo que actúe el control de duplicados de Kommo.
- **Cargas parciales.** Un error en un lote posterior al primero oculta qué filas ya se crearon.
- **Errores de red en la interfaz.** Los `fetch` no tienen `try/catch`; si falla la conexión, los botones quedan deshabilitados hasta recargar.
- **Planilla accesible por enlace** y su ID está en el código de un repositorio público.
- **Celdas con fórmulas o fechas.** Una fórmula cuyo resultado es `0` o vacío se lee como `[object Object]` y no cuenta como celda vacía. Las fórmulas numéricas pierden el `+` del formato. Esto afecta a teléfonos escritos a mano con `+`, que Google Sheets puede guardar como `=549...`. Las fechas se convierten al texto largo de `Date`.
- **Sin tests automatizados.**
