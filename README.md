# Kommo Scheduling

Carga masiva de turnos desde la Google Sheet **ENVIO MASIVO DE TURNOS** hacia Kommo.

Lee la hoja **HOJA CONECTADA CON KOMMO** y cada fila crea un lead en el embudo **Embudo turnos**, etapa **Leads Entrantes**:

- Nombre del contacto
- Teléfono oficina
- Semana, en el lead
- Barrio, Direccion, Depto, Observaciones y Zona, en el contacto

La lectura se detiene en la primera fila vacía.

## Publicar en Render

La app se publica como Web Service desde el repo `symbionet-ia/Kommo-scheduling`, rama `main`.

- Build: `npm ci --include=dev && npm run build`
- Start: `npm start`
- Variable: `KOMMO_ACCESS_TOKEN`

El token se carga en Render. No va en el repositorio.

## Correr en local

```bash
npm install
npm run dev
```

La app necesita `KOMMO_ACCESS_TOKEN` con el token de larga duración de la integración privada. La Google Sheet tiene que poder abrirse con el enlace.

## Uso

1. Abrí la página.
2. Tocá **Leer planilla**.
3. Revisá las filas.
4. Cargalas en Kommo.
