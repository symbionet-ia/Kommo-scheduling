import { readConnectedSheet } from "@/lib/sheet";
import { refuseCrossSite } from "@/lib/request-guard";

export async function POST(request: Request) {
  const blocked = refuseCrossSite(request);
  if (blocked) return blocked;

  try {
    const parsed = await readConnectedSheet();
    return Response.json(parsed);
  } catch (error) {
    return Response.json(
      {
        error:
          error instanceof Error
            ? error.message
            : "No pude leer la Google Sheet.",
      },
      { status: 400 },
    );
  }
}
