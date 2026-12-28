const SUBDOMAIN = "somosecolinkcomar";
const PIPELINE_NAME = "Embudo turnos";
const PIPELINE_ID = 8618663;
const STATUS_NAMES = ["Leads Entrantes", "Incoming leads"];

export type TurnoRow = {
  rowNumber: number;
  zona: string;
  nombre: string;
  barrio: string;
  direccion: string;
  depto: string;
  telefono: string;
  semana: string;
  observaciones: string;
};

type KommoField = {
  id: number;
  name: string;
  code?: string | null;
  type?: string;
  enums?: { id: number; value: string; code?: string }[] | null;
};

type FieldMap = {
  pipelineId: number;
  statusId: number;
  semanaFieldId: number;
  phoneFieldId: number;
  phoneEnum: { enum_id?: number; enum_code?: string };
  contactFields: {
    barrio: number;
    direccion: number;
    depto: number;
    observaciones: number;
    zona: number;
  };
};

function token() {
  return process.env.KOMMO_ACCESS_TOKEN?.trim() || "";
}

export function kommoConfigured() {
  return token().length > 0;
}

async function kommoFetch(path: string, init?: RequestInit) {
  const accessToken = token();
  if (!accessToken) {
    throw new Error("Falta KOMMO_ACCESS_TOKEN.");
  }

  const response = await fetch(`https://${SUBDOMAIN}.kommo.com/api/v4${path}`, {
    ...init,
    headers: {
      Authorization: `Bearer ${accessToken}`,
      Accept: "application/json",
      "Content-Type": "application/json",
      ...(init?.headers || {}),
    },
    cache: "no-store",
  });

  const text = await response.text();
  let body: unknown = null;
  if (text) {
    try {
      body = JSON.parse(text);
    } catch {
      body = text;
    }
  }

  if (!response.ok) {
    const detail =
      typeof body === "object" && body && "detail" in body
        ? String((body as { detail: unknown }).detail)
        : `Kommo respondió ${response.status}`;
    throw new Error(detail);
  }

  return body;
}

function normalize(value: string) {
  return value
    .normalize("NFD")
    .replace(/\p{M}/gu, "")
    .trim()
    .toLowerCase();
}

function findField(fields: KommoField[], names: string[]) {
  const wanted = names.map(normalize);
  return fields.find((field) => wanted.includes(normalize(field.name)));
}

function phoneEnum(field: KommoField) {
  const enums = field.enums || [];
  const office = enums.find((item) =>
    ["telefono oficina", "oficina", "work"].includes(normalize(item.value)) ||
    normalize(item.code || "") === "work",
  );
  if (office?.code) return { enum_code: office.code };
  if (office) return { enum_id: office.id };
  return { enum_code: "WORK" };
}

export async function loadFieldMap(): Promise<FieldMap> {
  const pipelinesBody = (await kommoFetch("/leads/pipelines")) as {
    _embedded?: {
      pipelines?: {
        id: number;
        name: string;
        _embedded?: { statuses?: { id: number; name: string }[] };
      }[];
    };
  };

  const pipelines = pipelinesBody._embedded?.pipelines || [];
  const pipeline =
    pipelines.find((item) => normalize(item.name) === normalize(PIPELINE_NAME)) ||
    pipelines.find((item) => item.id === PIPELINE_ID);

  if (!pipeline) {
    throw new Error("No encontré el embudo Embudo turnos.");
  }

  const status = (pipeline._embedded?.statuses || []).find((item) =>
    STATUS_NAMES.some((name) => normalize(item.name) === normalize(name)),
  );

  if (!status) {
    throw new Error("No encontré la etapa Leads Entrantes.");
  }

  const leadFieldsBody = (await kommoFetch("/leads/custom_fields?limit=250")) as {
    _embedded?: { custom_fields?: KommoField[] };
  };
  const contactFieldsBody = (await kommoFetch(
    "/contacts/custom_fields?limit=250",
  )) as {
    _embedded?: { custom_fields?: KommoField[] };
  };

  const leadFields = leadFieldsBody._embedded?.custom_fields || [];
  const contactFields = contactFieldsBody._embedded?.custom_fields || [];

  const semana = findField(leadFields, ["Semana"]);
  const phone =
    findField(contactFields, ["Teléfono oficina", "Telefono oficina"]) ||
    contactFields.find((field) => field.code === "PHONE");
  const barrio = findField(contactFields, ["Barrio"]);
  const direccion = findField(contactFields, ["Direccion", "Dirección"]);
  const depto = findField(contactFields, ["Depto"]);
  const observaciones = findField(contactFields, ["Observaciones"]);
  const zona = findField(contactFields, ["Zona"]);

  const missing = [
    !semana && "Semana",
    !phone && "Teléfono oficina",
    !barrio && "Barrio",
    !direccion && "Direccion",
    !depto && "Depto",
    !observaciones && "Observaciones",
    !zona && "Zona",
  ].filter(Boolean);

  if (missing.length > 0) {
    throw new Error(`No encontré estos campos en Kommo: ${missing.join(", ")}.`);
  }

  return {
    pipelineId: pipeline.id,
    statusId: status.id,
    semanaFieldId: semana!.id,
    phoneFieldId: phone!.id,
    phoneEnum: phoneEnum(phone!),
    contactFields: {
      barrio: barrio!.id,
      direccion: direccion!.id,
      depto: depto!.id,
      observaciones: observaciones!.id,
      zona: zona!.id,
    },
  };
}

function fieldValue(fieldId: number, value: string, extra?: Record<string, string | number>) {
  return {
    field_id: fieldId,
    values: [{ value, ...extra }],
  };
}

export function leadPayload(row: TurnoRow, map: FieldMap) {
  const contactFields = [];

  if (row.telefono) {
    contactFields.push(
      fieldValue(map.phoneFieldId, row.telefono, map.phoneEnum),
    );
  }
  if (row.barrio) contactFields.push(fieldValue(map.contactFields.barrio, row.barrio));
  if (row.direccion) {
    contactFields.push(fieldValue(map.contactFields.direccion, row.direccion));
  }
  if (row.depto) contactFields.push(fieldValue(map.contactFields.depto, row.depto));
  if (row.observaciones) {
    contactFields.push(
      fieldValue(map.contactFields.observaciones, row.observaciones),
    );
  }
  if (row.zona) contactFields.push(fieldValue(map.contactFields.zona, row.zona));

  const lead: Record<string, unknown> = {
    pipeline_id: map.pipelineId,
    status_id: map.statusId,
    _embedded: {
      contacts: [
        {
          name: row.nombre,
          custom_fields_values: contactFields,
        },
      ],
    },
  };

  if (row.semana) {
    lead.custom_fields_values = [fieldValue(map.semanaFieldId, row.semana)];
  }

  return lead;
}

export async function createLeads(rows: TurnoRow[]) {
  const map = await loadFieldMap();
  const results: {
    rowNumber: number;
    ok: boolean;
    leadId?: number;
    contactId?: number;
    merged?: boolean;
    error?: string;
  }[] = [];

  for (let index = 0; index < rows.length; index += 50) {
    const batch = rows.slice(index, index + 50);
    const payload = batch.map((row) => leadPayload(row, map));
    const response = (await kommoFetch("/leads/complex", {
      method: "POST",
      body: JSON.stringify(payload),
    })) as {
      id: number;
      contact_id: number;
      merged: boolean;
      request_id?: string[];
    }[];

    batch.forEach((row, batchIndex) => {
      const created = response[batchIndex];
      if (!created) {
        results.push({
          rowNumber: row.rowNumber,
          ok: false,
          error: "Kommo no devolvió esta fila.",
        });
        return;
      }
      results.push({
        rowNumber: row.rowNumber,
        ok: true,
        leadId: created.id,
        contactId: created.contact_id,
        merged: created.merged,
      });
    });

    if (index + 50 < rows.length) {
      await new Promise((resolve) => setTimeout(resolve, 250));
    }
  }

  return results;
}
