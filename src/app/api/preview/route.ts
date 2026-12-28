import { readTurnos } from "@/lib/excel";
import { refuseCrossSite } from "@/lib/request-guard";

export async function POST(request: Request) {
  const blocked = refuseCrossSite(request);
  if (blocked) return blocked;

  const form = await request.formData();
  const file = form.get("file");
  if (!(file instanceof File)) {
    return Response.json({ error: "Subí un archivo Excel." }, { status: 400 });
  }
  if (file.size > 2 * 1024 * 1024) {
    return Response.json({ error: "El archivo supera 2 MB." }, { status: 400 });
  }

  try {
    const parsed = await readTurnos(await file.arrayBuffer());
    return Response.json(parsed);
  } catch (error) {
    return Response.json(
      {
        error:
          error instanceof Error ? error.message : "No pude leer el Excel.",
      },
      { status: 400 },
    );
  }
}
