# Kommo Scheduling

Carga masiva de turnos desde un Excel hacia Kommo.

Cada fila crea un lead en el embudo **Embudo turnos**, etapa **Leads Entrantes**, con el contacto y los campos que hoy completa la planilla:

- Nombre del contacto
- Teléfono oficina
- Semana, en el lead
- Barrio, Direccion, Depto, Observaciones y Zona, en el contacto

La lectura se detiene en la primera fila vacía.

## Correr en local

```bash
npm install
npm run dev
```

La app necesita la variable `KOMMO_ACCESS_TOKEN` con el token de larga duración de la integración privada. Sin ese token se puede leer el Excel, pero la carga a Kommo no se envía.

## Uso

1. Abrí la página.
2. Subí el `.xlsx`.
3. Revisá las filas.
4. Cargalas en Kommo.
