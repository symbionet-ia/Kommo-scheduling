import { createLeads, kommoConfigured, type TurnoRow } from "@/lib/kommo";
import { refuseCrossSite } from "@/lib/request-guard";

export async function POST(request: Request) {
  const blocked = refuseCrossSite(request);
  if (blocked) return blocked;

  if (!kommoConfigured()) {
    return Response.json(
      { error: "Falta el token de Kommo. La carga no se envió." },
      { status: 503 },
    );
  }

  const body = (await request.json()) as { rows?: TurnoRow[] };
  const rows = body.rows || [];
  if (rows.length === 0) {
    return Response.json({ error: "No hay filas para cargar." }, { status: 400 });
  }
  if (rows.length > 500) {
    return Response.json(
      { error: "Esta carga admite hasta 500 filas." },
      { status: 400 },
    );
  }

  try {
    const results = await createLeads(rows);
    return Response.json({ results });
  } catch (error) {
    return Response.json(
      {
        error:
          error instanceof Error ? error.message : "Kommo rechazó la carga.",
      },
      { status: 502 },
    );
  }
}
