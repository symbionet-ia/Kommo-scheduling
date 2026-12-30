import { connection } from "next/server";
import { kommoConfigured, loadFieldMap } from "@/lib/kommo";

export async function GET() {
  await connection();

  if (!kommoConfigured()) {
    return Response.json({
      configured: false,
      message: "Todavía no está cargado el token de Kommo.",
    });
  }

  try {
    const map = await loadFieldMap();
    return Response.json({
      configured: true,
      pipelineId: map.pipelineId,
      statusId: map.statusId,
    });
  } catch (error) {
    return Response.json(
      {
        configured: true,
        error: error instanceof Error ? error.message : "No pude leer la cuenta.",
      },
      { status: 502 },
    );
  }
}
