# Kommo Scheduling

Lee la pestaña **HOJA CONECTADA CON KOMMO** de la planilla de Google Sheets y crea un lead con su contacto por cada fila, en **Embudo turnos → Leads Entrantes**.

## Documentación

- [Guía de usuario](docs/guia-de-usuario.md): cómo completar la planilla, cargar turnos y resolver problemas frecuentes. También está disponible en `/guia` dentro de la aplicación.
- [Documentación técnica](docs/documentacion-tecnica.md): arquitectura, integración con Kommo, API, despliegue y mantenimiento.

## Inicio rápido

```bash
npm ci
echo "KOMMO_ACCESS_TOKEN=tu_token" > .env
npm run dev
```

Abrí `http://localhost:3000`. Las cargas hechas en local crean leads reales en Kommo.

## Producción

Se despliega en Render como Web Service desde la rama `main`, con la variable `KOMMO_ACCESS_TOKEN`. La configuración de referencia está en `render.yaml`.
