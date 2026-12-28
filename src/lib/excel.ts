import ExcelJS from "exceljs";
import type { TurnoRow } from "@/lib/kommo";

const HEADERS = [
  "zona",
  "nombre",
  "barrio",
  "direccion",
  "depto",
  "telefono",
  "semana",
  "observaciones",
];

function normalizeHeader(value: string) {
  return value
    .normalize("NFD")
    .replace(/\p{M}/gu, "")
    .replace(/\*/g, "")
    .trim()
    .toLowerCase();
}

function cellText(cell: ExcelJS.Cell) {
  const value = cell.value;
  if (typeof value === "number") {
    const digits = Number.isInteger(value) ? String(value) : String(value);
    const format = cell.numFmt || "";
    if (format.startsWith("+") && !digits.startsWith("+")) return `+${digits}`;
    return digits;
  }

  const text = cell.text?.trim();
  if (text) return text;
  if (value == null) return "";
  if (typeof value === "object" && "text" in value && typeof value.text === "string") {
    return value.text.trim();
  }
  return String(value).trim();
}

function rowValues(row: ExcelJS.Row) {
  return Array.from({ length: 8 }, (_, index) => cellText(row.getCell(index + 1)));
}

function isHeader(values: string[]) {
  return HEADERS.every((header, index) => normalizeHeader(values[index] || "") === header);
}

function isEmpty(values: string[]) {
  return values.every((value) => value === "");
}

export async function readTurnos(buffer: ArrayBuffer) {
  const workbook = new ExcelJS.Workbook();
  await workbook.xlsx.load(buffer);

  const sheets = workbook.worksheets.map((sheet) => {
    const rows: TurnoRow[] = [];
    let started = false;
    let headerSeen = false;

    let stopped = false;
    sheet.eachRow({ includeEmpty: true }, (row, rowNumber) => {
      if (stopped) return;
      const values = rowValues(row);
      if (!started && isEmpty(values)) return;
      if (!started && isHeader(values)) {
        started = true;
        headerSeen = true;
        return;
      }
      if (!started) started = true;
      if (isEmpty(values)) {
        stopped = true;
        return;
      }

      rows.push({
        rowNumber,
        zona: values[0],
        nombre: values[1],
        barrio: values[2],
        direccion: values[3],
        depto: values[4],
        telefono: values[5],
        semana: values[6],
        observaciones: values[7],
      });
    });

    return {
      name: sheet.name,
      headerSeen,
      rows,
    };
  });

  const preferred =
    sheets.find((sheet) => sheet.headerSeen && sheet.rows.length > 0) ||
    sheets.find((sheet) => sheet.rows.length > 0) ||
    sheets[0];

  if (!preferred) {
    throw new Error("El archivo no tiene hojas.");
  }

  return {
    sheetName: preferred.name,
    sheets: sheets.map((sheet) => ({
      name: sheet.name,
      rowCount: sheet.rows.length,
    })),
    rows: preferred.rows,
  };
}
